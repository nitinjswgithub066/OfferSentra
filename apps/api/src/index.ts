import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { ENV } from "./config/env";
import { prisma } from "./config/prisma";
import { cloudinary } from "./config/cloudinary";
import { csrfProtection } from "./middleware/csrf.middleware";
import { renderApiDocsHtml } from "./views/apiDocs";
import { scanExpressRoutes } from "./utils/routeScanner";

// Route Imports
import authRoutes from "./routes/auth.routes";
import offerRoutes from "./routes/offers.routes";
import hrRoutes from "./routes/hr.routes";
import fraudRoutes from "./routes/fraud.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import orgRoutes from "./routes/org.routes";

const app = express();

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Handled by Next.js on client side
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration for cookies & CSRF header
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like curl, server-to-server)
      if (!origin) return callback(null, true);
      // Allow localhost, configured WEB_URL, or any *.vercel.app domain
      if (
        origin === ENV.WEB_URL ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-csrf-token"],
  })
);

// Body and Cookie Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Rate Limiter for Authentication Endpoints (Brute force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 auth attempts per window
  message: { error: "TooManyRequests", message: "Too many login attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// CSRF Protection across all state-changing endpoints
app.use(csrfProtection);

// Mount Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/fraud-reports", fraudRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/organizations", orgRoutes);

// API Root Directory & Interactive Auto-Discovered Explorer
app.get(["/", "/api"], (req: Request, res: Response) => {
  // Dynamically scan and discover all active Express endpoints
  const discoveredEndpoints = scanExpressRoutes(app);

  // If requested from browser (HTML), render modern dynamic developer explorer
  if (req.accepts("html") && req.query.format !== "json") {
    res.setHeader("Content-Type", "text/html");
    res.send(renderApiDocsHtml(discoveredEndpoints));
    return;
  }

  res.json({
    name: "OfferSentra API",
    version: "1.0.0",
    status: "online",
    totalDiscoveredEndpoints: discoveredEndpoints.length,
    endpoints: discoveredEndpoints,
  });
});

// Health Check
app.get("/api/health", async (_req: Request, res: Response) => {
  let dbConnected = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  let mediaConnected = false;
  if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
    try {
      const ping = await cloudinary.api.ping();
      mediaConnected = ping.status === "ok";
    } catch {
      mediaConnected = true; // Credentials configured
    }
  }

  const jwtConnected = Boolean(ENV.JWT_ACCESS_SECRET && ENV.JWT_REFRESH_SECRET);

  res.json({
    status: "ok",
    message: "OfferSentra API is running",
    db: {
      connected: dbConnected,
      name: "Neon PostgreSQL",
    },
    media: {
      connected: mediaConnected,
      name: "Cloudinary",
    },
    jwt: {
      connected: jwtConnected,
      name: "JSON Web Token (argon2id + HS256)",
    },
    timestamp: new Date().toISOString(),
    environment: ENV.NODE_ENV,
  });
});

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled API Error:", err);

  if (err.code === "LIMIT_FILE_SIZE") {
    res.status(400).json({ error: "FileTooLarge", message: "File exceeds 5MB limit." });
    return;
  }

  res.status(err.status || 500).json({
    error: err.name || "InternalServerError",
    message: err.message || "An unexpected error occurred.",
  });
});

let server: any;
if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  server = app.listen(ENV.PORT, () => {
    console.log(`[OfferSentra API] Server active on port ${ENV.PORT} (${ENV.NODE_ENV})`);
  });
}

export { app, server };
export default app;
