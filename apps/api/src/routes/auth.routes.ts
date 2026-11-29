import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AuthService } from "../services/auth.service";
import { authenticateJWT, ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { SignupSchema, LoginSchema, UserRole, OrgVerificationStatus } from "@offertrust/shared";
import { ENV } from "../config/env";

const router = Router();

// Cookie helper
function setAuthCookies(res: Response, accessToken: string, refreshToken: string, expiresAt: Date) {
  const isProd = ENV.IS_PROD;

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 15 * 60 * 1000, // 15 mins
    path: "/",
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    expires: expiresAt,
    path: "/",
  });
}

/**
 * GET /api/auth/csrf
 * Returns CSRF token for client
 */
router.get("/csrf", (req: Request, res: Response): void => {
  const token = req.cookies?.["offertrust_csrf"] || "ready";
  res.json({ csrfToken: token });
});

/**
 * POST /api/auth/signup
 */
router.post("/signup", validateBody(SignupSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role, orgName, orgDomain } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: "UserExists", message: "Email already registered." });
      return;
    }

    let orgId: string | null = null;

    // Handle Organization creation or link for HR / ORG_ADMIN
    if (role === UserRole.HR || role === UserRole.ORG_ADMIN) {
      if (!orgName && !orgDomain) {
        res.status(400).json({ error: "OrgDetailsRequired", message: "Organization name or domain is required for HR accounts." });
        return;
      }

      const domain = orgDomain || email.split("@")[1];
      let org = await prisma.organization.findUnique({ where: { domain } });

      if (!org) {
        org = await prisma.organization.create({
          data: {
            name: orgName || domain.split(".")[0].toUpperCase(),
            domain,
            verifiedStatus: OrgVerificationStatus.PENDING,
          },
        });
      }
      orgId = org.id;
    }

    const passwordHash = await AuthService.hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role,
        orgId,
      },
    });

    // Create Candidate Profile if Candidate role
    if (role === UserRole.CANDIDATE) {
      await prisma.candidateProfile.create({
        data: { userId: user.id },
      });
    }

    // Issue tokens and set HttpOnly cookies
    const tokenData = await AuthService.issueTokenPair(user.id, user.role as UserRole, user.orgId);
    setAuthCookies(res, tokenData.accessToken, tokenData.refreshToken, tokenData.expiresAt);

    res.status(201).json({
      message: "Account created successfully.",
      accessToken: tokenData.accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        orgId: user.orgId,
      },
    });
  } catch (error: any) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "InternalError", message: "Failed to create account." });
  }
});

/**
 * POST /api/auth/login
 */
router.post("/login", validateBody(LoginSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: "InvalidCredentials", message: "Invalid email or password." });
      return;
    }

    const isMatch = await AuthService.verifyPassword(user.passwordHash, password);
    if (!isMatch) {
      res.status(401).json({ error: "InvalidCredentials", message: "Invalid email or password." });
      return;
    }

    const tokenData = await AuthService.issueTokenPair(user.id, user.role as UserRole, user.orgId);
    setAuthCookies(res, tokenData.accessToken, tokenData.refreshToken, tokenData.expiresAt);

    res.json({
      message: "Login successful.",
      accessToken: tokenData.accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        orgId: user.orgId,
        orgName: user.organization?.name || null,
        orgVerified: user.organization?.verifiedStatus || null,
      },
    });
  } catch (error: any) {
    console.error("Login error:", error);
    res.status(500).json({ error: "InternalError", message: "Login failed." });
  }
});

/**
 * POST /api/auth/refresh
 */
router.post("/refresh", async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

    if (!refreshToken) {
      res.status(401).json({ error: "Unauthorized", message: "Refresh token is missing." });
      return;
    }

    const tokenData = await AuthService.rotateRefreshToken(refreshToken);
    setAuthCookies(res, tokenData.accessToken, tokenData.refreshToken, tokenData.expiresAt);

    res.json({ message: "Tokens refreshed successfully." });
  } catch (error: any) {
    // Clear cookies on error
    res.clearCookie(ACCESS_COOKIE_NAME);
    res.clearCookie(REFRESH_COOKIE_NAME);

    if (error.message === "TokenReuseDetected") {
      res.status(401).json({
        error: "SecurityAlert",
        message: "Refresh token reuse detected. All sessions revoked for security.",
      });
      return;
    }

    res.status(401).json({ error: "Unauthorized", message: "Invalid or expired refresh token." });
  }
});

/**
 * POST /api/auth/logout
 */
router.post("/logout", async (req: Request, res: Response): Promise<void> => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (refreshToken) {
      await AuthService.revokeSession(refreshToken);
    }
  } catch (ignored) {}

  res.clearCookie(ACCESS_COOKIE_NAME);
  res.clearCookie(REFRESH_COOKIE_NAME);
  res.json({ message: "Logged out successfully." });
});

/**
 * GET /api/auth/me
 */
router.get("/me", authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        orgId: true,
        organization: {
          select: { id: true, name: true, domain: true, verifiedStatus: true },
        },
        candidateProfile: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: "NotFound", message: "User not found." });
      return;
    }

    res.json({ user });
  } catch (error: any) {
    res.status(500).json({ error: "InternalError" });
  }
});

export default router;
