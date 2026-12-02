import { fetchWithAuth } from "./api";
import {
  CandidateNotification,
  CandidateSettingsPreferences,
  CandidateUser,
  DeviceSession,
  FeedbackItem,
  OfferItem,
  OrgItem,
  SupportTicket,
} from "./candidateTypes";
import {
  DEFAULT_CANDIDATE_PREFERENCES,
  DEMO_FEEDBACK,
  DEMO_NOTIFICATIONS,
  DEMO_SESSIONS,
  DEMO_TICKETS,
} from "./candidateMockData";

// ==========================================
// 1. Live Backend API Adapters (Express + Prisma)
// ==========================================

export async function getCandidateMe(): Promise<CandidateUser | null> {
  const res = await fetchWithAuth("/api/auth/me");
  if (!res.ok) return null;
  const data = await res.json();
  return data.user || null;
}

export async function logoutCandidate(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("offertrust_token");
    localStorage.removeItem("offertrust_user");
  }
  await fetchWithAuth("/api/auth/logout", { method: "POST" });
}

export async function getCandidateOffers(): Promise<OfferItem[]> {
  const res = await fetchWithAuth("/api/offers");
  if (!res.ok) {
    throw new Error("Unable to fetch candidate offers.");
  }
  const data = await res.json();
  return data.offers || [];
}

export async function getCandidateOfferDetail(offerId: string): Promise<OfferItem | null> {
  const res = await fetchWithAuth(`/api/offers/${offerId}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.offer || null;
}

export async function getOrganizations(): Promise<OrgItem[]> {
  const res = await fetchWithAuth("/api/organizations");
  if (!res.ok) return [];
  const data = await res.json();
  return data.organizations || [];
}

export async function uploadCandidateOffer(formData: FormData): Promise<OfferItem> {
  const res = await fetchWithAuth("/api/offers", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to upload offer.");
  }
  return data.offer;
}

export async function updateOfferEmploymentStatus(
  offerId: string,
  employmentStatus: string
): Promise<void> {
  const res = await fetchWithAuth(`/api/offers/${offerId}/employment-status`, {
    method: "PATCH",
    body: JSON.stringify({ employmentStatus }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Failed to update employment status.");
  }
}

export async function getOfferSignedDocumentUrl(offerId: string): Promise<{
  url: string;
  expiresInSeconds: number;
  fileName: string;
}> {
  const res = await fetchWithAuth(`/api/offers/${offerId}/document-url`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to generate signed document URL.");
  }
  return data;
}

export async function grantOfferConsent(
  offerId: string,
  granteeOrgId: string,
  scope: string
): Promise<void> {
  const res = await fetchWithAuth(`/api/offers/${offerId}/consent`, {
    method: "POST",
    body: JSON.stringify({ granteeOrgId, scope }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Failed to grant consent.");
  }
}

export async function revokeOfferConsent(consentId: string): Promise<void> {
  const res = await fetchWithAuth(`/api/offers/consent/${consentId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Failed to revoke consent.");
  }
}

export async function submitBackendFraudReport(payload: {
  reportedEntityType: "CANDIDATE" | "HR" | "ORGANIZATION";
  reportedEntityId: string;
  reason: string;
  description: string;
  evidenceUrl?: string;
}): Promise<{ reportId: string }> {
  const res = await fetchWithAuth("/api/fraud-reports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Failed to file fraud report.");
  }
  return data;
}

// ==========================================
// 2. Client-Side Demo Adapters (Future Backend Integration)
// ==========================================

const KEYS = {
  tickets: "offersentra_demo_tickets_v1",
  feedback: "offersentra_demo_feedback_v1",
  notifications: "offersentra_demo_notifications_v1",
  sessions: "offersentra_demo_sessions_v1",
  preferences: "offersentra_demo_candidate_prefs_v1",
  profileExtra: "offersentra_demo_candidate_profile_v1",
};

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("offersentra-demo-store-updated"));
  } catch {}
}

export function getDemoTickets(): SupportTicket[] {
  return readStore<SupportTicket[]>(KEYS.tickets, DEMO_TICKETS);
}

export function saveDemoTickets(tickets: SupportTicket[]): void {
  writeStore(KEYS.tickets, tickets);
}

export function getDemoFeedbackList(): FeedbackItem[] {
  return readStore<FeedbackItem[]>(KEYS.feedback, DEMO_FEEDBACK);
}

export function saveDemoFeedbackList(items: FeedbackItem[]): void {
  writeStore(KEYS.feedback, items);
}

export function getDemoNotifications(): CandidateNotification[] {
  return readStore<CandidateNotification[]>(KEYS.notifications, DEMO_NOTIFICATIONS);
}

export function saveDemoNotifications(items: CandidateNotification[]): void {
  writeStore(KEYS.notifications, items);
}

export function getDemoSessions(): DeviceSession[] {
  return readStore<DeviceSession[]>(KEYS.sessions, DEMO_SESSIONS);
}

export function saveDemoSessions(items: DeviceSession[]): void {
  writeStore(KEYS.sessions, items);
}

export function formatOrgWithHR(org: OrgItem): string {
  const hrNames = (org.members || []).map((m) => m.name).filter(Boolean);
  if (hrNames.length > 0) {
    return `${org.name} (${org.domain}) — HR: ${hrNames.join(", ")}`;
  }
  return `${org.name} (${org.domain}) — No HR assigned yet`;
}

export function getCandidatePreferences(): CandidateSettingsPreferences {
  return {
    ...DEFAULT_CANDIDATE_PREFERENCES,
    ...readStore<Partial<CandidateSettingsPreferences>>(
      KEYS.preferences,
      DEFAULT_CANDIDATE_PREFERENCES
    ),
  };
}

export function saveCandidatePreferences(prefs: CandidateSettingsPreferences): void {
  writeStore(KEYS.preferences, prefs);
}

export interface DemoProfileExtras {
  phone: string;
  headline: string;
  location: string;
}

export function getDemoProfileExtras(): DemoProfileExtras {
  return readStore<DemoProfileExtras>(KEYS.profileExtra, {
    phone: "",
    headline: "",
    location: "",
  });
}

export function saveDemoProfileExtras(extras: DemoProfileExtras): void {
  writeStore(KEYS.profileExtra, extras);
}
