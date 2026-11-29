import { prisma } from "../config/prisma";
import { ConsentScope, VerificationStatus } from "@offertrust/shared";

export class ConsentService {
  /**
   * Grants consent for a specific organization to view an offer
   */
  static async grantConsent(params: {
    offerId: string;
    candidateId: string;
    granteeOrgId: string;
    scope: ConsentScope;
  }) {
    // Revoke any previous active consent for the same org + offer first
    await prisma.consent.updateMany({
      where: {
        offerId: params.offerId,
        candidateId: params.candidateId,
        granteeOrgId: params.granteeOrgId,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    return prisma.consent.create({
      data: {
        offerId: params.offerId,
        candidateId: params.candidateId,
        granteeOrgId: params.granteeOrgId,
        scope: params.scope,
      },
    });
  }

  /**
   * Revokes consent immediately
   */
  static async revokeConsent(consentId: string, candidateId: string) {
    const consent = await prisma.consent.findFirst({
      where: { id: consentId, candidateId },
    });

    if (!consent) {
      throw new Error("ConsentNotFound");
    }

    return prisma.consent.update({
      where: { id: consentId },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Looks up candidate offers for a third-party organization, strictly filtering fields by active consent
   */
  static async getConsentedOffers(candidateId: string, viewingOrgId: string) {
    // Find all active (non-revoked) consents granted to this org
    const activeConsents = await prisma.consent.findMany({
      where: {
        candidateId,
        granteeOrgId: viewingOrgId,
        revokedAt: null,
      },
      include: {
        offer: {
          include: {
            company: { select: { id: true, name: true, domain: true } },
          },
        },
      },
    });

    if (!activeConsents.length) {
      return [];
    }

    // Filter and sanitize each offer by its granted consent scope
    return activeConsents
      .filter((c: any) => c.offer && c.offer.verificationStatus === VerificationStatus.VERIFIED)
      .map((c: any) => {
        const offer = c.offer;
        const base = {
          offerId: offer.id,
          uniqueOfferId: offer.uniqueOfferId,
          company: offer.company.name,
          roleTitle: offer.roleTitle,
          verificationStatus: offer.verificationStatus,
          employmentStatus: offer.employmentStatus,
          joiningDate: offer.joiningDate,
          consentScope: c.scope,
          consentGrantedAt: c.grantedAt,
        };

        if (c.scope === ConsentScope.FULL_COMPENSATION || c.scope === ConsentScope.ALL) {
          return {
            ...base,
            ctcFixed: offer.ctcFixed,
            ctcVariable: offer.ctcVariable,
          };
        }

        // Default / ROLE_AND_STATUS_ONLY strictly redacts salary numbers
        return base;
      });
  }
}
