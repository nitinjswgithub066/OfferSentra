import { prisma } from "../config/prisma";
import { VerificationAction } from "@offertrust/shared";

export class AuditService {
  /**
   * Append-only record insertion into verification_events table.
   * Under no circumstances is an UPDATE or DELETE executed on this table.
   */
  static async recordEvent(params: {
    offerId: string;
    actorId: string;
    action: VerificationAction;
    reason?: string;
    metadataSnapshot?: Record<string, any>;
  }) {
    return prisma.verificationEvent.create({
      data: {
        offerId: params.offerId,
        actorId: params.actorId,
        action: params.action,
        reason: params.reason || null,
        metadataSnapshot: params.metadataSnapshot ? JSON.stringify(params.metadataSnapshot) : null,
      },
    });
  }

  static async getOfferHistory(offerId: string) {
    return prisma.verificationEvent.findMany({
      where: { offerId },
      include: {
        actor: {
          select: { id: true, name: true, role: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }
}
