export interface CandidateOrganization {
  id: string;
  name: string;
  domain: string;
  verifiedStatus?: string;
}

export interface CandidateProfileRecord {
  id: string;
  userId: string;
  institution?: string | null;
  program?: string | null;
  contactNumber?: string | null;
  createdAt?: string;
}

export interface CandidateUser {
  id: string;
  name: string;
  email: string;
  role: string;
  orgId?: string | null;
  createdAt?: string;
  organization?: CandidateOrganization | null;
  candidateProfile?: CandidateProfileRecord | null;
}

export interface ConsentItem {
  id: string;
  offerId?: string;
  scope: "ROLE_AND_STATUS_ONLY" | "FULL_COMPENSATION" | "ALL" | string;
  grantedAt: string;
  revokedAt?: string | null;
  granteeOrg: { id: string; name: string; domain?: string };
}

export interface VerificationEventItem {
  id: string;
  offerId?: string;
  action:
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "VERIFIED"
    | "REJECTED"
    | "STATUS_CHANGED"
    | "DUPLICATE_FLAGGED"
    | string;
  reason?: string | null;
  createdAt: string;
  actor?: { id?: string; name: string; role: string } | null;
}

export interface OfferDocumentMeta {
  id: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

export interface OfferItem {
  id: string;
  uniqueOfferId: string;
  roleTitle: string;
  ctcFixed: number | string;
  ctcVariable: number | string;
  joiningDate: string;
  verificationStatus: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "EXPIRED";
  employmentStatus: "OFFERED" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "JOINED";
  duplicateFlag: boolean;
  duplicateReason?: string | null;
  createdAt: string;
  updatedAt?: string;
  company: CandidateOrganization;
  consents: ConsentItem[];
  verificationEvents?: VerificationEventItem[];
  document?: OfferDocumentMeta | null;
}

export interface OrgMemberSummary {
  id: string;
  name: string;
  role: string;
}

export interface OrgItem {
  id: string;
  name: string;
  domain: string;
  verifiedStatus?: string;
  members?: OrgMemberSummary[];
}

// ==========================================
// Future-Backend Interfaces (Demo Adapters)
// ==========================================

export type TicketCategory =
  | "Offer Verification Issue"
  | "Suspicious Offer"
  | "Organization Complaint"
  | "HR Communication Issue"
  | "Account Issue"
  | "Technical Problem"
  | "General Support";

export type TicketStatus =
  | "Open"
  | "Assigned"
  | "In Progress"
  | "Waiting for Candidate"
  | "Escalated"
  | "Resolved"
  | "Closed";

export type TicketPriority = "Low" | "Normal" | "High" | "Urgent";

export interface TicketMessage {
  id: string;
  senderName: string;
  senderRole: "CANDIDATE" | "SUPPORT" | "PLATFORM_ADMIN" | "HR";
  body: string;
  attachmentName?: string;
  createdAt: string;
}

export interface TicketActivity {
  id: string;
  label: string;
  timestamp: string;
  actor: string;
}

export interface SupportTicket {
  id: string;
  demoReference: string;
  subject: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTeam: string;
  relatedOfferId?: string;
  relatedOfferLabel?: string;
  relatedOrgId?: string;
  relatedOrgName?: string;
  createdAt: string;
  updatedAt: string;
  isDemo: true;
  messages: TicketMessage[];
  activities: TicketActivity[];
}

export type FeedbackCategory =
  | "UI/UX Improvement"
  | "Feature Suggestion"
  | "Technical Experience"
  | "Verification Experience"
  | "General Feedback";

export interface FeedbackItem {
  id: string;
  category: FeedbackCategory;
  rating: number;
  subject: string;
  description: string;
  attachmentName?: string;
  status: "Received (Demo)" | "Under Review (Demo)" | "Logged";
  createdAt: string;
  isDemo: true;
}

export type NotificationType =
  | "Offer Verification"
  | "Consent Request"
  | "Consent Change"
  | "Ticket Reply"
  | "Ticket Status"
  | "Security Alert"
  | "Session Activity";

export interface CandidateNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  href: string;
  createdAt: string;
  isDemo: boolean;
}

export type SessionStatus = "Current" | "Active" | "Restricted" | "Revoked";

export interface DeviceSession {
  sessionId: string;
  userId: string;
  deviceName: string;
  deviceType: "Desktop" | "Mobile" | "Tablet";
  browser: string;
  os: string;
  approximateLocation: string;
  ipMasked: string;
  firstLoginAt: string;
  lastActiveAt: string;
  status: SessionStatus;
  restrictionReason?: string | null;
  restrictedAt?: string | null;
  restrictedByAdminId?: string | null;
  reviewRequestStatus?: "NONE" | "SUBMITTED" | "APPROVED" | "REJECTED";
  adminDecisionNote?: string | null;
  isDemo: true;
}

export interface CandidateSettingsPreferences {
  emailOfferUpdates: boolean;
  emailConsentAlerts: boolean;
  emailSecurityAlerts: boolean;
  compactTables: boolean;
  requireConsentConfirmation: boolean;
  defaultConsentScope: "ROLE_AND_STATUS_ONLY" | "FULL_COMPENSATION" | "ALL";
  defaultOffersView: "table" | "cards";
}
