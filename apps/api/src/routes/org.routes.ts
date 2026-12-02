import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { authenticateJWT } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { UserRole, OrgVerificationStatus } from "@offertrust/shared";

const router = Router();

/**
 * GET /api/organizations
 * Public list of registered organizations (for candidate offer upload dropdown)
 */
router.get("/", async (_req: Request, res: Response): Promise<void> => {
  try {
    const orgs = await prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        domain: true,
        verifiedStatus: true,
        members: {
          where: {
            role: { in: [UserRole.HR, UserRole.ORG_ADMIN] },
            isActive: true,
          },
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });
    res.json({ organizations: orgs });
  } catch (error) {
    res.status(500).json({ error: "InternalError" });
  }
});

/**
 * PATCH /api/organizations/:id/verify
 * Admin verifies or rejects an organization account
 */
router.patch(
  "/:id/verify",
  authenticateJWT,
  requireRole(UserRole.PLATFORM_ADMIN),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { status } = req.body; // "VERIFIED" | "REJECTED"
      const orgId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const updated = await prisma.organization.update({
        where: { id: orgId },
        data: {
          verifiedStatus: status,
          verifiedAt: status === OrgVerificationStatus.VERIFIED ? new Date() : null,
        },
      });

      res.json({ message: `Organization status set to ${status}.`, organization: updated });
    } catch (error) {
      res.status(500).json({ error: "InternalError" });
    }
  }
);

export default router;
