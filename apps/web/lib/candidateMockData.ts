import {
  CandidateNotification,
  CandidateSettingsPreferences,
  DeviceSession,
  FeedbackItem,
  SupportTicket,
} from "./candidateTypes";

/**
 * Isolated demonstration data for modules whose dedicated backend endpoints
 * are scheduled for the next backend milestone. Never represented as live production data.
 */

export const DEMO_TICKETS: SupportTicket[] = [
  {
    id: "demo-tkt-1",
    demoReference: "DEMO-OS-2026-000104",
    subject: "Clarification on duplicate fingerprint match notice",
    description:
      "I uploaded an updated signed PDF of my engineering offer and noticed a potential duplicate screening notice. Requesting guidance on HR review steps.",
    category: "Offer Verification Issue",
    status: "In Progress",
    priority: "Normal",
    assignedTeam: "Verification Operations (Demo)",
    relatedOfferLabel: "Offer Screening Queue",
    createdAt: "2026-11-28T10:15:00.000Z",
    updatedAt: "2026-12-01T14:20:00.000Z",
    isDemo: true,
    messages: [
      {
        id: "msg-1",
        senderName: "Candidate (You)",
        senderRole: "CANDIDATE",
        body: "Uploaded revised PDF document after fixing joining date formatting; seeing duplicate screening indicator.",
        createdAt: "2026-11-28T10:15:00.000Z",
      },
      {
        id: "msg-2",
        senderName: "Verification Specialist",
        senderRole: "SUPPORT",
        body: "A duplicate fingerprint flag highlights that the same document or matching role/CTC metadata appeared previously so HR can review carefully. It does not automatically mean fraud.",
        createdAt: "2026-12-01T14:20:00.000Z",
      },
    ],
    activities: [
      { id: "act-1", label: "Demo ticket created", timestamp: "2026-11-28T10:15:00.000Z", actor: "Candidate" },
      { id: "act-2", label: "Assigned to Verification Operations", timestamp: "2026-11-28T12:00:00.000Z", actor: "Routing (Demo)" },
      { id: "act-3", label: "First support response recorded", timestamp: "2026-12-01T14:20:00.000Z", actor: "Support" },
    ],
  },
  {
    id: "demo-tkt-2",
    demoReference: "DEMO-OS-2026-000091",
    subject: "Consent revocation propagation confirmation",
    description:
      "Confirming that revoking access from Consent Center immediately stops third-party HR lookup visibility.",
    category: "General Support",
    status: "Resolved",
    priority: "Low",
    assignedTeam: "Privacy & Trust Desk (Demo)",
    createdAt: "2026-11-22T09:00:00.000Z",
    updatedAt: "2026-11-24T16:45:00.000Z",
    isDemo: true,
    messages: [
      {
        id: "msg-21",
        senderName: "Candidate (You)",
        senderRole: "CANDIDATE",
        body: "Does revoking consent take effect right away for external recruiters?",
        createdAt: "2026-11-22T09:00:00.000Z",
      },
      {
        id: "msg-22",
        senderName: "Privacy Support",
        senderRole: "SUPPORT",
        body: "Yes. Revoking sets revokedAt on the consent record and excludes it from HR lookup queries immediately.",
        createdAt: "2026-11-24T16:45:00.000Z",
      },
    ],
    activities: [
      { id: "act-21", label: "Demo ticket created", timestamp: "2026-11-22T09:00:00.000Z", actor: "Candidate" },
      { id: "act-22", label: "Marked Resolved", timestamp: "2026-11-24T16:45:00.000Z", actor: "Privacy Support" },
    ],
  },
];

export const DEMO_FEEDBACK: FeedbackItem[] = [
  {
    id: "demo-fb-1",
    category: "Verification Experience",
    rating: 5,
    subject: "Clear separation of verification vs employment status",
    description:
      "Having employment acceptance status separate from company HR verification status makes tracking much clearer.",
    status: "Received (Demo)",
    createdAt: "2026-11-30T11:20:00.000Z",
    isDemo: true,
  },
  {
    id: "demo-fb-2",
    category: "UI/UX Improvement",
    rating: 4,
    subject: "Collapsible sidebar and quick consent filters",
    description:
      "Would appreciate direct filtering across consent history and document expiry indicators.",
    status: "Under Review (Demo)",
    createdAt: "2026-11-27T15:10:00.000Z",
    isDemo: true,
  },
];

export const DEMO_NOTIFICATIONS: CandidateNotification[] = [
  {
    id: "demo-notif-1",
    type: "Security Alert",
    title: "Session security model preview",
    message:
      "Monitor connected devices and submit restriction review requests in Sessions & Devices (Demo preview pending session table API).",
    isRead: false,
    href: "/candidate/sessions",
    createdAt: "2026-12-02T14:00:00.000Z",
    isDemo: true,
  },
  {
    id: "demo-notif-2",
    type: "Ticket Reply",
    title: "Support reply on DEMO-OS-2026-000104",
    message: "Verification Specialist responded to your duplicate screening inquiry.",
    isRead: false,
    href: "/candidate/tickets/demo-tkt-1",
    createdAt: "2026-12-01T14:20:00.000Z",
    isDemo: true,
  },
  {
    id: "demo-notif-3",
    type: "Consent Change",
    title: "Consent permissions ready to manage",
    message: "Review active organization sharing scopes or revoke access anytime in Consent Center.",
    isRead: true,
    href: "/candidate/consent",
    createdAt: "2026-11-29T09:30:00.000Z",
    isDemo: true,
  },
];

export const DEMO_SESSIONS: DeviceSession[] = [
  {
    sessionId: "sess_demo_9f41a8c2e014",
    userId: "current-candidate",
    deviceName: "Primary Desktop Browser",
    deviceType: "Desktop",
    browser: "Chrome 131",
    os: "Windows 11",
    approximateLocation: "Demo Region (Client Browser)",
    ipMasked: "192.0.2.x (Masked)",
    firstLoginAt: "2026-12-02T09:00:00.000Z",
    lastActiveAt: "2026-12-03T00:00:00.000Z",
    status: "Current",
    isDemo: true,
  },
  {
    sessionId: "sess_demo_4b12d9e77a31",
    userId: "current-candidate",
    deviceName: "Mobile Companion Device",
    deviceType: "Mobile",
    browser: "Safari Mobile",
    os: "iOS 18",
    approximateLocation: "Demo Region",
    ipMasked: "198.51.100.x (Masked)",
    firstLoginAt: "2026-11-29T18:10:00.000Z",
    lastActiveAt: "2026-12-01T21:15:00.000Z",
    status: "Active",
    isDemo: true,
  },
  {
    sessionId: "sess_demo_77c0f3a91e88",
    userId: "current-candidate",
    deviceName: "Unrecognized Work Terminal",
    deviceType: "Desktop",
    browser: "Firefox 132",
    os: "Linux x86_64",
    approximateLocation: "Demo Anomaly Example",
    ipMasked: "203.0.113.x (Masked)",
    firstLoginAt: "2026-11-25T07:40:00.000Z",
    lastActiveAt: "2026-11-26T04:12:00.000Z",
    status: "Restricted",
    restrictionReason: "Administrative security hold (Demo example — only Admin can lift restriction).",
    restrictedAt: "2026-11-26T06:00:00.000Z",
    restrictedByAdminId: "admin_sec_demo_01",
    reviewRequestStatus: "NONE",
    isDemo: true,
  },
  {
    sessionId: "sess_demo_10e8a2c40b19",
    userId: "current-candidate",
    deviceName: "Older Laptop Session",
    deviceType: "Desktop",
    browser: "Edge 130",
    os: "Windows 10",
    approximateLocation: "Demo Region",
    ipMasked: "192.0.2.x (Masked)",
    firstLoginAt: "2026-11-18T11:00:00.000Z",
    lastActiveAt: "2026-11-20T17:30:00.000Z",
    status: "Revoked",
    isDemo: true,
  },
];

export const DEFAULT_CANDIDATE_PREFERENCES: CandidateSettingsPreferences = {
  emailOfferUpdates: true,
  emailConsentAlerts: true,
  emailSecurityAlerts: true,
  compactTables: false,
  requireConsentConfirmation: true,
  defaultConsentScope: "ROLE_AND_STATUS_ONLY",
  defaultOffersView: "table",
};
