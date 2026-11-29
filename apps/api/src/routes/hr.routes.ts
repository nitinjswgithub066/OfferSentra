import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { authenticateJWT } from "../middleware/auth.middleware";
import { requireRole, requireVerifiedOrg } from "../middleware/rbac.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { ConsentService } from "../services/consent.service";
import {
  UserRole,
  VerificationStatus,
  VerificationAction,
  EmploymentStatus,
  VerificationDecisionSchema,
  DirectOfferIssueSchema,
} from "@offertrust/shared";

const router = Router();

// Centralized HR & Org Admin guard
router.use(authenticateJWT, requireRole(UserRole.HR, UserRole.ORG_ADMIN));

/**
 * GET /api/hr/queue
 * Verification queue for HR's company
 */
router.get("/queue", requireVerifiedOrg, async (req: Request, res: Response): Promise<void> => {
  try {
    const queue = await prisma.offer.findMany({
      where: {
        companyId: req.user!.orgId!,
        verificationStatus: {
          in: [VerificationStatus.PENDING, VerificationStatus.UNDER_REVIEW],
        },
      },
      include: {
        candidate: {
          select: { id: true, name: true, email: true },
        },
        document: {
          select: { id: true, fileName: true, mimeType: true, fileSize: true },
        },
        verificationEvents: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ queue });
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

/**
 * POST /api/hr/offers/:id/verify
 * HR approves or rejects an offer with explicit reason
 */
router.post(
  "/offers/:id/verify",
  requireVerifiedOrg,
  validateBody(VerificationDecisionSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { status, reason } = req.body;
      const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const offer = await prisma.offer.findUnique({
        where: { id: offerId },
      });

      if (!offer) {
        res.status(404).json({ error: "NotFound", message: "Offer not found." });
        return;
      }

      // Security check: HR can ONLY verify offers issued in their organization's name
      if (offer.companyId !== req.user!.orgId) {
        res.status(403).json({
          error: "Forbidden",
          message: "You cannot verify offers belonging to a different organization.",
        });
        return;
      }

      const action =
        status === VerificationStatus.VERIFIED
          ? VerificationAction.VERIFIED
          : VerificationAction.REJECTED;

      const updated = await prisma.$transaction(async (tx: any) => {
        const off = await tx.offer.update({
          where: { id: offerId },
          data: { verificationStatus: status },
        });

        // Immutable Audit Log write
        await tx.verificationEvent.create({
          data: {
            offerId: off.id,
            actorId: req.user!.userId,
            action,
            reason,
          },
        });

        // Notify candidate
        await tx.notification.create({
          data: {
            userId: off.candidateId,
            title: `Offer ${status === VerificationStatus.VERIFIED ? "Verified" : "Rejected"}`,
            message: `Your offer from ${req.user!.orgId} was marked as ${status}. Reason: ${reason}`,
          },
        });

        return off;
      });

      res.json({
        message: `Offer successfully marked as ${status}.`,
        offer: {
          id: updated.id,
          verificationStatus: updated.verificationStatus,
        },
      });
    } catch (error) {
      console.error("Verification decision error:", error);
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * POST /api/hr/offers/issue
 * Issue official offer directly (auto-verified against company records)
 */
router.post(
  "/offers/issue",
  requireVerifiedOrg,
  validateBody(DirectOfferIssueSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { candidateEmail, candidateName, roleTitle, ctcFixed, ctcVariable, joiningDate } = req.body;

      // Find or create candidate user
      let candidate = await prisma.user.findUnique({ where: { email: candidateEmail } });

      if (!candidate) {
        // Create candidate with temporary password placeholder
        candidate = await prisma.user.create({
          data: {
            email: candidateEmail,
            name: candidateName,
            passwordHash: "INVITED_PENDING_ACTIVATION",
            role: UserRole.CANDIDATE,
          },
        });

        await prisma.candidateProfile.create({
          data: { userId: candidate.id },
        });
      }

      // Create pre-verified official offer
      const offer = await prisma.$transaction(async (tx: any) => {
        const off = await tx.offer.create({
          data: {
            candidateId: candidate.id,
            companyId: req.user!.orgId!,
            roleTitle,
            ctcFixed,
            ctcVariable,
            joiningDate,
            verificationStatus: VerificationStatus.VERIFIED, // Auto-verified by company directly
            employmentStatus: EmploymentStatus.OFFERED,
          },
        });

        await tx.verificationEvent.create({
          data: {
            offerId: off.id,
            actorId: req.user!.userId,
            action: VerificationAction.VERIFIED,
            reason: "Direct official offer issued by verified company HR.",
          },
        });

        return off;
      });

      res.status(201).json({
        message: "Official offer issued successfully.",
        offer: {
          id: offer.id,
          uniqueOfferId: offer.uniqueOfferId,
          roleTitle: offer.roleTitle,
          verificationStatus: offer.verificationStatus,
        },
      });
    } catch (error) {
      console.error("Direct offer issue error:", error);
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * GET /api/hr/candidates/:candidateId/offers
 * Consent-gated candidate lookup
 */
router.get("/candidates/:candidateId/offers", requireVerifiedOrg, async (req: Request, res: Response): Promise<void> => {
  try {
    const candidateId = Array.isArray(req.params.candidateId) ? req.params.candidateId[0] : req.params.candidateId;

    const consentedOffers = await ConsentService.getConsentedOffers(candidateId, req.user!.orgId!);

    if (!consentedOffers.length) {
      res.status(403).json({
        error: "ConsentRequired",
        message: "Candidate has not granted active consent for your organization to view their verified offers.",
      });
      return;
    }

    res.json({ consentedOffers });
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

export default router;
