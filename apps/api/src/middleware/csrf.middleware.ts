import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { ENV } from "../config/env";

export const CSRF_COOKIE_NAME = "offertrust_csrf";
export const CSRF_HEADER_NAME = "x-csrf-token";

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  // Ensure a CSRF cookie exists
  let csrfCookie = req.cookies?.[CSRF_COOKIE_NAME];
  if (!csrfCookie) {
    csrfCookie = generateCsrfToken();
    res.cookie(CSRF_COOKIE_NAME, csrfCookie, {
      httpOnly: false, // Must be readable by client JS to send in header
      secure: ENV.IS_PROD,
      sameSite: ENV.IS_PROD ? "none" : "lax",
      path: "/",
    });
  }

  // Safe HTTP methods do not require CSRF token validation
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  if (safeMethods.includes(req.method.toUpperCase())) {
    return next();
  }

  // Initial public authentication routes do not have a pre-existing authenticated session to forge
  const publicAuthPaths = ["/api/auth/signup", "/api/auth/login", "/api/auth/refresh"];
  if (publicAuthPaths.some((p) => req.path.startsWith(p) || req.originalUrl.startsWith(p))) {
    return next();
  }

  // State-changing requests must present matching x-csrf-token header
  const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;

  if (!headerToken || !csrfCookie || headerToken !== csrfCookie) {
    res.status(403).json({
      error: "CSRF verification failed",
      message: "A valid x-csrf-token header matching the CSRF cookie is required for state-changing requests.",
    });
    return;
  }

  next();
}
