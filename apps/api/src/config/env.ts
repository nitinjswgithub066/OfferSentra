import dotenv from "dotenv";
import path from "path";

// Load .env from root or apps/api
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

export const ENV = {
  PORT: parseInt(process.env.PORT || "5000", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: process.env.NODE_ENV === "production",
  API_URL: process.env.API_URL || "http://localhost:5000",
  WEB_URL: process.env.WEB_URL || "http://localhost:3000",

  DATABASE_URL: process.env.DATABASE_URL || "",

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "dev-insecure-access-secret-32-chars-min!",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "dev-insecure-refresh-secret-32-chars-min!",
  CSRF_SECRET: process.env.CSRF_SECRET || "dev-csrf-secret-key-32-chars-long!",

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
};
