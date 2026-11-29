import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { authenticateJWT } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validateBody } from "../middleware/validate.middleware";
import {
  UserRole,
  FraudReportStatus,
  AppealStatus,
  FraudReportSchema,
  BlacklistDecisionSchema,
  AppealSubmitSchema,
} from "@offertrust/shared";

const router = Router();

/**
 * POST /api/fraud-reports
 * Any authenticated user can file a fraud report with evidence
 */
router.post(
  "/",
  authenticateJWT,
  validateBody(FraudReportSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { reportedEntityType, reportedEntityId, reason, description, evidenceUrl } = req.body;

      const report = await prisma.fraudReport.create({
        data: {
          reportedEntityType,
          reportedEntityId,
          reporterId: req.user!.userId,
          reason,
          description,
          evidenceUrl: evidenceUrl || null,
          status: FraudReportStatus.PENDING_REVIEW,
        },
      });

      res.status(201).json({
        message: "Fraud report filed and queued for administrator investigation.",
        reportId: report.id,
      });
    } catch (error) {
      console.error("Fraud report error:", error);
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * GET /api/fraud-reports
 * Platform admin investigation queue
 */
router.get(
  "/",
  authenticateJWT,
  requireRole(UserRole.PLATFORM_ADMIN),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const reports = await prisma.fraudReport.findMany({
        include: {
          reporter: { select: { id: true, name: true, role: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({ reports });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * POST /api/fraud-reports/:id/decision
 * Admin decides: Dismiss report OR Blacklist entity
 */
router.post(
  "/:id/decision",
  authenticateJWT,
  requireRole(UserRole.PLATFORM_ADMIN),
  validateBody(BlacklistDecisionSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { action, reason } = req.body; // action: "DISMISS" | "BLACKLIST"
      const reportId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const report = await prisma.fraudReport.findUnique({
        where: { id: reportId },
      });

      if (!report) {
        res.status(404).json({ error: "NotFound", message: "Report not found." });
        return;
      }

      if (action === "DISMISS") {
        await prisma.fraudReport.update({
          where: { id: reportId },
          data: { status: FraudReportStatus.DISMISSED },
        });

        res.json({ message: "Report dismissed." });
        return;
      }

      // Action: Blacklist entity
      await prisma.$transaction(async (tx: any) => {
        await tx.fraudReport.update({
          where: { id: reportId },
          data: { status: FraudReportStatus.UPHELD },
        });

        await tx.blacklistEntry.upsert({
          where: { entityId: report.reportedEntityId },
          update: {
            reason,
            decidedBy: req.user!.userId,
            decidedAt: new Date(),
          },
          create: {
            entityType: report.reportedEntityType,
            entityId: report.reportedEntityId,
            reason,
            decidedBy: req.user!.userId,
          },
        });
      });

      res.json({ message: "Entity successfully blacklisted and report upheld." });
    } catch (error) {
      console.error("Fraud decision error:", error);
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * GET /api/fraud-reports/blacklist
 * Admin view all blacklisted entities
 */
router.get(
  "/blacklist/all",
  authenticateJWT,
  requireRole(UserRole.PLATFORM_ADMIN),
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const blacklist = await prisma.blacklistEntry.findMany({
        include: {
          admin: { select: { name: true, email: true } },
          appeals: {
            include: { submitter: { select: { name: true, email: true } } },
          },
        },
        orderBy: { decidedAt: "desc" },
      });

      res.json({ blacklist });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

/**
 * POST /api/fraud-reports/blacklist/:entityId/appeal
 * Blacklisted entity submits an appeal
 */
router.post(
  "/blacklist/:entityId/appeal",
  authenticateJWT,
  validateBody(AppealSubmitSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { statement } = req.body;
      const entityId = Array.isArray(req.params.entityId) ? req.params.entityId[0] : req.params.entityId;

      const blacklistEntry = await prisma.blacklistEntry.findUnique({
        where: { entityId },
      });

      if (!blacklistEntry) {
        res.status(404).json({ error: "NotFound", message: "Blacklist entry not found." });
        return;
      }

      const appeal = await prisma.appeal.create({
        data: {
          blacklistEntryId: blacklistEntry.id,
          submittedBy: req.user!.userId,
          statement,
          status: AppealStatus.SUBMITTED,
        },
      });

      await prisma.blacklistEntry.update({
        where: { id: blacklistEntry.id },
        data: { appealStatus: AppealStatus.SUBMITTED },
      });

      res.status(201).json({ message: "Appeal submitted successfully.", appealId: appeal.id });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

export default router;
