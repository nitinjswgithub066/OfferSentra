import { z } from "zod";

// ==========================================
// User Roles & Organization Enums
// ==========================================
export enum UserRole {
  CANDIDATE = "CANDIDATE",
  HR = "HR",
  ORG_ADMIN = "ORG_ADMIN",
  PLATFORM_ADMIN = "PLATFORM_ADMIN",
}

export enum OrgVerificationStatus {
  PENDING = "PENDING",
  VERIFIED = "VERIFIED",
  REJECTED = "REJECTED",
}

// ==========================================
// Offer Status Enums (Separated Strictly)
// ==========================================
export enum VerificationStatus {
  PENDING = "PENDING",
  UNDER_REVIEW = "UNDER_REVIEW",
  VERIFIED = "VERIFIED",
  REJECTED = "REJECTED",
  EXPIRED = "EXPIRED",
}

export enum EmploymentStatus {
  OFFERED = "OFFERED",
  ACCEPTED = "ACCEPTED",
  DECLINED = "DECLINED",
  WITHDRAWN = "WITHDRAWN",
  JOINED = "JOINED",
}

// ==========================================
// Consent & Privacy Enums
// ==========================================
export enum ConsentScope {
  ALL = "ALL",
  ROLE_AND_STATUS_ONLY = "ROLE_AND_STATUS_ONLY",
  FULL_COMPENSATION = "FULL_COMPENSATION",
}

// ==========================================
// Audit & Verification Action Enums
// ==========================================
export enum VerificationAction {
  SUBMITTED = "SUBMITTED",
  UNDER_REVIEW = "UNDER_REVIEW",
  VERIFIED = "VERIFIED",
  REJECTED = "REJECTED",
  STATUS_CHANGED = "STATUS_CHANGED",
  DUPLICATE_FLAGGED = "DUPLICATE_FLAGGED",
}

// ==========================================
// Fraud & Blacklist Enums
// ==========================================
export enum EntityType {
  CANDIDATE = "CANDIDATE",
  HR = "HR",
  ORGANIZATION = "ORGANIZATION",
}

export enum FraudReportStatus {
  PENDING_REVIEW = "PENDING_REVIEW",
  INVESTIGATING = "INVESTIGATING",
  DISMISSED = "DISMISSED",
  UPHELD = "UPHELD",
}

export enum AppealStatus {
  NONE = "NONE",
  SUBMITTED = "SUBMITTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

// ==========================================
// Minimal JWT Token Payload
// Strictly minimal — NO PII, salaries, or names
// ==========================================
export interface JWTPayload {
  userId: string;
  role: UserRole;
  orgId?: string | null;
}

// ==========================================
// Zod Validation Schemas
// ==========================================
export const SignupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.nativeEnum(UserRole),
  orgName: z.string().optional(),
  orgDomain: z.string().optional(),
});

export type SignupInput = z.infer<typeof SignupSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const OfferUploadSchema = z.object({
  companyId: z.string().uuid("Invalid company UUID"),
  roleTitle: z.string().min(2, "Role title is required"),
  ctcFixed: z.coerce.number().positive("Fixed CTC must be positive"),
  ctcVariable: z.coerce.number().min(0, "Variable CTC must be non-negative").default(0),
  joiningDate: z.string().min(4, "Joining date is required"),
});

export type OfferUploadInput = z.infer<typeof OfferUploadSchema>;

export const DirectOfferIssueSchema = z.object({
  candidateEmail: z.string().email("Valid candidate email required"),
  candidateName: z.string().min(2, "Candidate name required"),
  roleTitle: z.string().min(2, "Role title required"),
  ctcFixed: z.coerce.number().positive("Fixed CTC must be positive"),
  ctcVariable: z.coerce.number().min(0, "Variable CTC must be non-negative").default(0),
  joiningDate: z.string().min(4, "Joining date is required"),
});

export type DirectOfferIssueInput = z.infer<typeof DirectOfferIssueSchema>;

export const VerificationDecisionSchema = z.object({
  status: z.enum([VerificationStatus.VERIFIED, VerificationStatus.REJECTED]),
  reason: z.string().min(3, "Reason must be at least 3 characters"),
});

export type VerificationDecisionInput = z.infer<typeof VerificationDecisionSchema>;

export const ConsentGrantSchema = z.object({
  granteeOrgId: z.string().uuid("Valid organization ID required"),
  scope: z.nativeEnum(ConsentScope).default(ConsentScope.ROLE_AND_STATUS_ONLY),
});

export type ConsentGrantInput = z.infer<typeof ConsentGrantSchema>;

export const EmploymentStatusUpdateSchema = z.object({
  employmentStatus: z.nativeEnum(EmploymentStatus),
});

export type EmploymentStatusUpdateInput = z.infer<typeof EmploymentStatusUpdateSchema>;

export const FraudReportSchema = z.object({
  reportedEntityType: z.nativeEnum(EntityType),
  reportedEntityId: z.string().uuid("Target entity ID required"),
  reason: z.string().min(5, "Reason is required (min 5 chars)"),
  description: z.string().min(10, "Detailed description is required"),
  evidenceUrl: z.string().url().optional(),
});

export type FraudReportInput = z.infer<typeof FraudReportSchema>;

export const BlacklistDecisionSchema = z.object({
  reason: z.string().min(10, "Justification is required for blacklisting"),
});

export type BlacklistDecisionInput = z.infer<typeof BlacklistDecisionSchema>;

export const AppealSubmitSchema = z.object({
  statement: z.string().min(20, "Detailed statement is required for an appeal (min 20 chars)"),
});

export type AppealSubmitInput = z.infer<typeof AppealSubmitSchema>;
