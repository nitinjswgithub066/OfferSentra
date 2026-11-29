import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";
import { JWTPayload, UserRole } from "@offertrust/shared";

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export const ACCESS_COOKIE_NAME = "offertrust_access";
export const REFRESH_COOKIE_NAME = "offertrust_refresh";

export function authenticateJWT(req: Request, res: Response, next: NextFunction): void {
  // Read token from HttpOnly cookie or Authorization header
  let token = req.cookies?.[ACCESS_COOKIE_NAME];
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401).json({
      error: "Unauthorized",
      message: "Authentication token is required.",
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_ACCESS_SECRET) as JWTPayload;
    req.user = {
      userId: decoded.userId,
      role: decoded.role as UserRole,
      orgId: decoded.orgId || null,
    };
    next();
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
      res.status(401).json({
        error: "TokenExpired",
        message: "Access token expired. Please refresh your session.",
      });
      return;
    }

    res.status(401).json({
      error: "InvalidToken",
      message: "Provided authentication token is invalid.",
    });
    return;
  }
}
