import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { authenticateJWT } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { UserRole, VerificationStatus, FraudReportStatus } from "@offertrust/shared";

const router = Router();

/**
 * GET /api/dashboard/transparency
 * Public Aggregate Transparency Metrics (Strictly Zero Candidate PII)
 */
router.get("/transparency", async (_req: Request, res: Response): Promise<void> => {
  try {
    // Only aggregate verified offers
    const verifiedOffers = await prisma.offer.findMany({
      where: { verificationStatus: VerificationStatus.VERIFIED },
      select: {
        company: { select: { name: true } },
        roleTitle: true,
        ctcFixed: true,
      },
    });

    // Group by Company and Role
    const groupedMap = new Map<
      string,
      { company: string; role: string; ctcs: number[]; count: number }
    >();

    for (const off of verifiedOffers) {
      const key = `${off.company.name}__${off.roleTitle.toLowerCase()}`;
      const ctcVal = Number(off.ctcFixed);

      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          company: off.company.name,
          role: off.roleTitle,
          ctcs: [ctcVal],
          count: 1,
        });
      } else {
        const item = groupedMap.get(key)!;
        item.ctcs.push(ctcVal);
        item.count += 1;
      }
    }

    const aggregates = Array.from(groupedMap.values()).map((item) => {
      const sorted = item.ctcs.sort((a, b) => a - b);
      const minCtc = sorted[0];
      const maxCtc = sorted[sorted.length - 1];
      const avgCtc = Math.round(sorted.reduce((acc, curr) => acc + curr, 0) / sorted.length);

      return {
        company: item.company,
        role: item.role,
        verifiedOfferCount: item.count,
        minCompensation: minCtc,
        maxCompensation: maxCtc,
        avgCompensation: avgCtc,
      };
    });

    res.json({ aggregates });
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

/**
 * GET /api/dashboard/admin
 * Platform Admin Operational Metrics
 */
router.get(
  "/admin",
  authenticateJWT,
  requireRole(UserRole.PLATFORM_ADMIN),
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const [
        totalOffers,
        pendingVerification,
        verifiedOffers,
        duplicateFlagged,
        openFraudReports,
        blacklistedCount,
        totalUsers,
        totalOrgs,
      ] = await Promise.all([
        prisma.offer.count(),
        prisma.offer.count({ where: { verificationStatus: VerificationStatus.PENDING } }),
        prisma.offer.count({ where: { verificationStatus: VerificationStatus.VERIFIED } }),
        prisma.offer.count({ where: { duplicateFlag: true } }),
        prisma.fraudReport.count({ where: { status: FraudReportStatus.PENDING_REVIEW } }),
        prisma.blacklistEntry.count(),
        prisma.user.count(),
        prisma.organization.count(),
      ]);

      res.json({
        stats: {
          totalOffers,
          pendingVerification,
          verifiedOffers,
          duplicateFlagged,
          openFraudReports,
          blacklistedCount,
          totalUsers,
          totalOrgs,
        },
      });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

export default router;
