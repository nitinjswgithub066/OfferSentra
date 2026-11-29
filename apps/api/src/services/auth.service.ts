import argon2 from "argon2";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { ENV } from "../config/env";
import { prisma } from "../config/prisma";
import { JWTPayload, UserRole } from "@offertrust/shared";

// 15-minute access token expiry
const ACCESS_TOKEN_EXPIRY = "15m";
// 7-day refresh token expiry (in days)
const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
  }

  static async verifyPassword(hash: string, plain: string): Promise<boolean> {
    return argon2.verify(hash, plain);
  }

  static hashToken(rawToken: string): string {
    return crypto.createHash("sha256").update(rawToken).digest("hex");
  }

  static generateAccessToken(payload: JWTPayload): string {
    return jwt.sign(payload, ENV.JWT_ACCESS_SECRET, {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    });
  }

  static async issueTokenPair(userId: string, role: UserRole, orgId?: string | null, existingFamilyId?: string) {
    const payload: JWTPayload = { userId, role, orgId: orgId || null };
    const accessToken = this.generateAccessToken(payload);

    // Generate random 64-byte refresh token string
    const rawRefreshToken = crypto.randomBytes(64).toString("hex");
    const tokenHash = this.hashToken(rawRefreshToken);
    const familyId = existingFamilyId || uuidv4();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId,
        familyId,
        expiresAt,
        isRevoked: false,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      expiresAt,
    };
  }

  /**
   * Secure Refresh Token Rotation with Automatic Reuse Detection
   * If a revoked token is used, all tokens in the same family are immediately revoked!
   */
  static async rotateRefreshToken(rawRefreshToken: string) {
    const tokenHash = this.hashToken(rawRefreshToken);

    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!tokenRecord) {
      throw new Error("InvalidRefreshToken");
    }

    // Reuse detection: If token was already revoked, someone is replaying it!
    if (tokenRecord.isRevoked) {
      // Invalidate ENTIRE token family
      await prisma.refreshToken.updateMany({
        where: { familyId: tokenRecord.familyId },
        data: { isRevoked: true },
      });
      throw new Error("TokenReuseDetected");
    }

    if (new Date() > tokenRecord.expiresAt) {
      throw new Error("RefreshTokenExpired");
    }

    // Invalidate current token
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { isRevoked: true },
    });

    // Issue new pair in the same family
    return this.issueTokenPair(
      tokenRecord.user.id,
      tokenRecord.user.role as UserRole,
      tokenRecord.user.orgId,
      tokenRecord.familyId
    );
  }

  static async revokeSession(rawRefreshToken: string) {
    const tokenHash = this.hashToken(rawRefreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { isRevoked: true },
    });
  }
}
