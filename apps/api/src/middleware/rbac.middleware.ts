import { Request, Response, NextFunction } from "express";
import { UserRole, OrgVerificationStatus } from "@offertrust/shared";
import { prisma } from "../config/prisma";

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized", message: "User session required." });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: "Forbidden",
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}.`,
      });
      return;
    }

    next();
  };
}

export async function requireVerifiedOrg(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user || !req.user.orgId) {
    res.status(403).json({
      error: "Forbidden",
      message: "An associated organization is required for this action.",
    });
    return;
  }

  const org = await prisma.organization.findUnique({
    where: { id: req.user.orgId },
    select: { verifiedStatus: true },
  });

  if (!org || org.verifiedStatus !== OrgVerificationStatus.VERIFIED) {
    res.status(403).json({
      error: "Forbidden",
      message: "Your organization account is not verified. Contact platform admin.",
    });
    return;
  }

  next();
}

export async function requireOfferAccess(req: Request, res: Response, next: NextFunction): Promise<void> {
  const offerId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const user = req.user;

  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: { candidateId: true, companyId: true },
  });

  if (!offer) {
    res.status(404).json({ error: "NotFound", message: "Offer not found." });
    return;
  }

  // Candidate who owns the offer has access
  if (user.role === UserRole.CANDIDATE && offer.candidateId === user.userId) {
    return next();
  }

  // Company HR / Org Admin for this offer's company has access
  if ((user.role === UserRole.HR || user.role === UserRole.ORG_ADMIN) && user.orgId === offer.companyId) {
    return next();
  }

  // Platform admin has oversight access
  if (user.role === UserRole.PLATFORM_ADMIN) {
    return next();
  }

  res.status(403).json({
    error: "Forbidden",
    message: "You do not have permission to access or modify this offer.",
  });
}
