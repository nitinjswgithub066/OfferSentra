import { prisma } from "../config/prisma";
import crypto from "crypto";

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  reason?: string;
  matchedOfferId?: string;
}

export class DuplicateDetectionService {
  static computeSha256(buffer: Buffer): string {
    return crypto.createHash("sha256").update(buffer).digest("hex");
  }

  /**
   * Evaluates an offer for potential duplication using two independent layers:
   * 1. Exact SHA-256 document fingerprint match
   * 2. Candidate + Company + Role + CTC metadata collision
   */
  static async evaluateDuplicate(params: {
    sha256Hash: string;
    candidateId: string;
    companyId: string;
    roleTitle: string;
    ctcFixed: number;
    joiningDate: string;
  }): Promise<DuplicateCheckResult> {
    // Check 1: Exact Document Hash Match
    const existingDoc = await prisma.offerDocument.findFirst({
      where: { sha256Hash: params.sha256Hash },
      include: {
        offer: {
          select: { id: true, candidateId: true, companyId: true, uniqueOfferId: true },
        },
      },
    });

    if (existingDoc && existingDoc.offer) {
      return {
        isDuplicate: true,
        reason: `Exact document fingerprint match with offer #${existingDoc.offer.uniqueOfferId.substring(0, 8)}`,
        matchedOfferId: existingDoc.offer.id,
      };
    }

    // Check 2: Metadata collision (same candidate, company, role, and similar CTC)
    const existingMetadataMatch = await prisma.offer.findFirst({
      where: {
        candidateId: params.candidateId,
        companyId: params.companyId,
        roleTitle: {
          equals: params.roleTitle,
          mode: "insensitive",
        },
      },
      select: { id: true, uniqueOfferId: true, ctcFixed: true },
    });

    if (existingMetadataMatch) {
      const existingCtc = Number(existingMetadataMatch.ctcFixed);
      const diffPercent = Math.abs(existingCtc - params.ctcFixed) / Math.max(existingCtc, params.ctcFixed);

      // Within 10% compensation or identical role with same company
      if (diffPercent <= 0.1) {
        return {
          isDuplicate: true,
          reason: `Metadata similarity detected for role "${params.roleTitle}" with this company (Offer #${existingMetadataMatch.uniqueOfferId.substring(0, 8)})`,
          matchedOfferId: existingMetadataMatch.id,
        };
      }
    }

    return { isDuplicate: false };
  }
}
