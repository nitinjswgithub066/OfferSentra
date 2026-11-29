import { DuplicateDetectionService } from "../services/duplicate.service";

describe("Duplicate Detection Engine", () => {
  test("computes deterministic SHA-256 fingerprint for document buffers", () => {
    const buffer1 = Buffer.from("Offer Letter Content 2026 - TCS");
    const buffer2 = Buffer.from("Offer Letter Content 2026 - TCS");
    const buffer3 = Buffer.from("Different Offer Content - Wipro");

    const hash1 = DuplicateDetectionService.computeSha256(buffer1);
    const hash2 = DuplicateDetectionService.computeSha256(buffer2);
    const hash3 = DuplicateDetectionService.computeSha256(buffer3);

    expect(hash1).toBeDefined();
    expect(hash1.length).toBe(64);
    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
  });
});
