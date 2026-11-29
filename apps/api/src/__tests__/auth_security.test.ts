import { AuthService } from "../services/auth.service";
import { UserRole } from "@offertrust/shared";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";

describe("Authentication & Security Engine", () => {
  test("hashes and securely verifies password with argon2id", async () => {
    const rawPassword = "StrongPassword123!";
    const hash = await AuthService.hashPassword(rawPassword);

    expect(hash).toContain("$argon2id$");

    const isMatch = await AuthService.verifyPassword(hash, rawPassword);
    expect(isMatch).toBe(true);

    const isWrong = await AuthService.verifyPassword(hash, "WrongPassword123!");
    expect(isWrong).toBe(false);
  });

  test("access token strictly contains minimal payload without candidate PII or salary", () => {
    const minimalPayload = {
      userId: "123e4567-e89b-12d3-a456-426614174000",
      role: UserRole.CANDIDATE,
      orgId: null,
    };

    const token = AuthService.generateAccessToken(minimalPayload);
    const decoded = jwt.verify(token, ENV.JWT_ACCESS_SECRET) as any;

    expect(decoded.userId).toBe(minimalPayload.userId);
    expect(decoded.role).toBe(UserRole.CANDIDATE);
    expect(decoded.salary).toBeUndefined();
    expect(decoded.ctc).toBeUndefined();
    expect(decoded.name).toBeUndefined();
  });
});
