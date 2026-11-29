import { cloudinary } from "../config/cloudinary";
import { ENV } from "../config/env";
import path from "path";
import fs from "fs";

export interface StoredDocumentMetadata {
  storageProvider: string;
  privateFileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export class StorageService {
  /**
   * Uploads file buffer securely as a private asset.
   * If Cloudinary is configured, uploads as private/authenticated asset.
   * If local dev without credentials, stores safely in local private vault.
   */
  static async uploadPrivateFile(
    fileBuffer: Buffer,
    originalName: string,
    mimeType: string
  ): Promise<StoredDocumentMetadata> {
    const isCloudinaryConfigured =
      Boolean(ENV.CLOUDINARY_CLOUD_NAME) &&
      Boolean(ENV.CLOUDINARY_API_KEY) &&
      Boolean(ENV.CLOUDINARY_API_SECRET);

    if (isCloudinaryConfigured) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "offertrust_private_offers",
            type: "authenticated", // Private asset! Never exposed via public URL
            resource_type: "auto",
            public_id: `doc_${Date.now()}_${path.parse(originalName).name}`,
          },
          (error, result) => {
            if (error || !result) {
              return reject(error || new Error("Upload to Cloudinary failed"));
            }
            resolve({
              storageProvider: "CLOUDINARY",
              privateFileId: result.public_id,
              fileName: originalName,
              mimeType,
              fileSize: result.bytes || fileBuffer.length,
            });
          }
        );
        uploadStream.end(fileBuffer);
      });
    }

    // Local Private Fallback (for development / offline testing)
    const localDir = path.resolve(__dirname, "../../private_vault");
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }

    const safeFileId = `local_${Date.now()}_${Buffer.from(originalName).toString("hex").slice(0, 8)}`;
    const targetPath = path.join(localDir, safeFileId);
    fs.writeFileSync(targetPath, fileBuffer);

    return {
      storageProvider: "LOCAL_VAULT",
      privateFileId: safeFileId,
      fileName: originalName,
      mimeType,
      fileSize: fileBuffer.length,
    };
  }

  /**
   * Generates a time-limited signed URL for authorized viewers.
   * Strictly expires in 1 hour (3600 seconds).
   */
  static generateExpiringSignedUrl(privateFileId: string, storageProvider: string): string {
    if (storageProvider === "CLOUDINARY" && ENV.CLOUDINARY_CLOUD_NAME) {
      const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour
      return cloudinary.utils.private_download_url(privateFileId, "pdf", {
        type: "authenticated",
        expires_at: expiresAt,
      });
    }

    // For local vault, returns proxy URL that authenticates user before streaming
    return `${ENV.API_URL}/api/offers/documents/view/${encodeURIComponent(privateFileId)}`;
  }
}
