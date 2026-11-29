import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../config/prisma";
import { authenticateJWT } from "../middleware/auth.middleware";
import { requireRole, requireOfferAccess } from "../middleware/rbac.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { StorageService } from "../services/storage.service";
import { DuplicateDetectionService } from "../services/duplicate.service";
import { AuditService } from "../services/audit.service";
import { ConsentService } from "../services/consent.service";
import {
  UserRole,
  VerificationStatus,
  EmploymentStatus,
  VerificationAction,
  ConsentGrantSchema,
  EmploymentStatusUpdateSchema,
} from "@offertrust/shared";

const router = Router();

// Multer in-memory storage with security limits (max 5MB, strict MIME check)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ["application/pdf", "image/jpeg", "image/png"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("InvalidFileType: Only PDF, JPG, and PNG files are accepted."));
    }
  },
});

/**
 * POST /api/offers
 * Candidate uploads offer letter document & metadata
 */
router.post(
  "/",
  authenticateJWT,
  requireRole(UserRole.CANDIDATE),
  upload.single("document"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "MissingFile", message: "Offer letter file (PDF or image) is required." });
        return;
      }

      const { companyId, roleTitle, ctcFixed, ctcVariable, joiningDate } = req.body;

      if (!companyId || !roleTitle || !ctcFixed || !joiningDate) {
        res.status(400).json({
          error: "MissingFields",
          message: "companyId, roleTitle, ctcFixed, and joiningDate are required.",
        });
        return;
      }

      // 1. Verify company exists
      const company = await prisma.organization.findUnique({
        where: { id: companyId },
      });
      if (!company) {
        res.status(404).json({ error: "CompanyNotFound", message: "Specified organization does not exist." });
        return;
      }

      const parsedFixed = parseFloat(ctcFixed);
      const parsedVariable = ctcVariable ? parseFloat(ctcVariable) : 0;

      // 2. Compute SHA-256 Hash of uploaded file
      const sha256Hash = DuplicateDetectionService.computeSha256(req.file.buffer);

      // 3. Duplicate Detection Check
      const dupCheck = await DuplicateDetectionService.evaluateDuplicate({
        sha256Hash,
        candidateId: req.user!.userId,
        companyId,
        roleTitle,
        ctcFixed: parsedFixed,
        joiningDate,
      });

      // 4. Store file securely in private vault (Cloudinary authenticated or local vault)
      const storedDoc = await StorageService.uploadPrivateFile(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      // 5. Database transaction: Create Offer, Document record, and Audit Event
      const offer = await prisma.$transaction(async (tx: any) => {
        const newOffer = await tx.offer.create({
          data: {
            candidateId: req.user!.userId,
            companyId,
            roleTitle,
            ctcFixed: parsedFixed,
            ctcVariable: parsedVariable,
            joiningDate,
            verificationStatus: VerificationStatus.PENDING,
            employmentStatus: EmploymentStatus.OFFERED,
            duplicateFlag: dupCheck.isDuplicate,
            duplicateReason: dupCheck.reason || null,
          },
        });

        await tx.offerDocument.create({
          data: {
            offerId: newOffer.id,
            storageProvider: storedDoc.storageProvider,
            privateFileId: storedDoc.privateFileId,
            fileName: storedDoc.fileName,
            mimeType: storedDoc.mimeType,
            fileSize: storedDoc.fileSize,
            sha256Hash,
          },
        });

        await tx.verificationEvent.create({
          data: {
            offerId: newOffer.id,
            actorId: req.user!.userId,
            action: dupCheck.isDuplicate
              ? VerificationAction.DUPLICATE_FLAGGED
              : VerificationAction.SUBMITTED,
            reason: dupCheck.isDuplicate ? dupCheck.reason : "Candidate submitted offer letter.",
          },
        });

        return newOffer;
      });

      res.status(201).json({
        message: "Offer letter uploaded successfully.",
        offer: {
          id: offer.id,
          uniqueOfferId: offer.uniqueOfferId,
          roleTitle: offer.roleTitle,
          verificationStatus: offer.verificationStatus,
          duplicateFlag: offer.duplicateFlag,
          duplicateReason: offer.duplicateReason,
        },
      });
    } catch (error: any) {
      console.error("Offer upload error:", error);
      res.status(500).json({ error: "InternalError", message: error.message || "Failed to process offer upload." });
    }
  }
);

/**
 * GET /api/offers
 * List own offers for the logged in candidate
 */
router.get(
  "/",
  authenticateJWT,
  requireRole(UserRole.CANDIDATE),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const offers = await prisma.offer.findMany({
        where: { candidateId: req.user!.userId },
        include: {
          company: { select: { id: true, name: true, domain: true, verifiedStatus: true } },
          consents: {
            where: { revokedAt: null },
            include: { granteeOrg: { select: { id: true, name: true } } },
          },
          verificationEvents: {
            orderBy: { createdAt: "desc" },
            take: 3,
            include: { actor: { select: { name: true, role: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ offers });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * GET /api/offers/:id
 * Get single offer with full timeline
 */
router.get("/:id", authenticateJWT, requireOfferAccess, async (req: Request, res: Response): Promise<void> => {
  try {
    const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        company: { select: { id: true, name: true, domain: true, verifiedStatus: true } },
        candidate: { select: { id: true, name: true, email: true } },
        document: { select: { id: true, fileName: true, mimeType: true, fileSize: true, createdAt: true } },
        consents: {
          include: { granteeOrg: { select: { id: true, name: true } } },
        },
        verificationEvents: {
          orderBy: { createdAt: "asc" },
          include: { actor: { select: { id: true, name: true, role: true } } },
        },
      },
    });

    if (!offer) {
      res.status(404).json({ error: "NotFound" });
      return;
    }

    res.json({ offer });
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

/**
 * GET /api/offers/:id/document-url
 * Generates an expiring signed URL strictly post-authorization
 */
router.get(
  "/:id/document-url",
  authenticateJWT,
  requireOfferAccess,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const doc = await prisma.offerDocument.findUnique({
        where: { offerId },
      });

      if (!doc) {
        res.status(404).json({ error: "DocumentNotFound" });
        return;
      }

      const signedUrl = StorageService.generateExpiringSignedUrl(doc.privateFileId, doc.storageProvider);
      res.json({
        url: signedUrl,
        expiresInSeconds: 3600,
        fileName: doc.fileName,
      });
    } catch (error: any) {
      res.status(500).json({ error: "InternalError", message: error.message });
    }
  }
);

/**
 * PATCH /api/offers/:id/employment-status
 * Candidate updates employment status (Offered, Accepted, Declined, Withdrawn, Joined)
 */
router.patch(
  "/:id/employment-status",
  authenticateJWT,
  requireRole(UserRole.CANDIDATE),
  requireOfferAccess,
  validateBody(EmploymentStatusUpdateSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { employmentStatus } = req.body;
      const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const updated = await prisma.$transaction(async (tx: any) => {
        const off = await tx.offer.update({
          where: { id: offerId },
          data: { employmentStatus },
        });

        await tx.verificationEvent.create({
          data: {
            offerId: off.id,
            actorId: req.user!.userId,
            action: VerificationAction.STATUS_CHANGED,
            reason: `Candidate updated employment status to ${employmentStatus}`,
          },
        });

        return off;
      });

      res.json({ message: "Status updated.", employmentStatus: updated.employmentStatus });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * POST /api/offers/:id/consent
 * Candidate grants consent to prospective company
 */
router.post(
  "/:id/consent",
  authenticateJWT,
  requireRole(UserRole.CANDIDATE),
  requireOfferAccess,
  validateBody(ConsentGrantSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { granteeOrgId, scope } = req.body;
      const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const consent = await ConsentService.grantConsent({
        offerId,
        candidateId: req.user!.userId,
        granteeOrgId,
        scope,
      });

      res.status(201).json({ message: "Consent granted successfully.", consent });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * DELETE /api/offers/consent/:consentId
 * Candidate revokes consent immediately
 */
router.delete(
  "/consent/:consentId",
  authenticateJWT,
  requireRole(UserRole.CANDIDATE),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const consentId = Array.isArray(req.params.consentId) ? req.params.consentId[0] : req.params.consentId;
      await ConsentService.revokeConsent(consentId, req.user!.userId);
      res.json({ message: "Consent revoked successfully." });
    } catch (error: any) {
      if (error.message === "ConsentNotFound") {
        res.status(404).json({ error: "NotFound", message: "Consent record not found." });
        return;
      }
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * Local Vault Stream Endpoint (Protected)
 */
router.get("/documents/view/:fileId", authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  try {
    const fileId = Array.isArray(req.params.fileId) ? req.params.fileId[0] : req.params.fileId;
    const localDir = path.resolve(__dirname, "../../private_vault");
    const filePath = path.join(localDir, path.basename(fileId));

    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: "NotFound", message: "File not found in vault." });
      return;
    }

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

export default router;
