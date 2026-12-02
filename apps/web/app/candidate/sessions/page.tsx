"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Info, Laptop, MonitorSmartphone, ShieldAlert } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import SessionCard from "@/components/dashboard/SessionCard";
import ConfirmationDialog from "@/components/dashboard/ConfirmationDialog";
import { DeviceNetworkVisual3D } from "@/components/dashboard/CandidateVisuals";
import { DeviceSession } from "@/lib/candidateTypes";
import { getDemoSessions, saveDemoSessions } from "@/lib/candidateService";

export default function CandidateSessionsPage() {
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const [revokeTarget, setRevokeTarget] = useState<DeviceSession | null>(null);
  const [terminateOthersOpen, setTerminateOthersOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<DeviceSession | null>(null);

  useEffect(() => {
    setSessions(getDemoSessions());
  }, []);

  const currentCount = sessions.filter((s) => s.status === "Current").length;
  const otherActiveCount = sessions.filter((s) => s.status === "Active").length;
  const restrictedCount = sessions.filter((s) => s.status === "Restricted").length;
  const totalActiveCount = currentCount + otherActiveCount;

  const confirmSingleRevoke = () => {
    if (!revokeTarget) return;
    const next = sessions.map((s) =>
      s.sessionId === revokeTarget.sessionId ? { ...s, status: "Revoked" as const } : s
    );
    setSessions(next);
    saveDemoSessions(next);
    setActionBanner(
      `Demo Preview: Session ${revokeTarget.sessionId} marked Revoked locally. Server-side session revocation requires the planned Sessions API.`
    );
    setRevokeTarget(null);
  };

  const confirmTerminateOthers = () => {
    const next = sessions.map((s) =>
      s.status === "Active" ? { ...s, status: "Revoked" as const } : s
    );
    setSessions(next);
    saveDemoSessions(next);
    setActionBanner(
      "Demo Preview: Other active devices marked Revoked locally while your current session remains active. Real multi-device token revocation requires backend refresh-token session listing."
    );
    setTerminateOthersOpen(false);
  };

  const confirmReviewRequest = () => {
    if (!reviewTarget) return;
    const next = sessions.map((s) =>
      s.sessionId === reviewTarget.sessionId
        ? { ...s, reviewRequestStatus: "SUBMITTED" as const }
        : s
    );
    setSessions(next);
    saveDemoSessions(next);
    setActionBanner(
      `Demo Preview: Review request recorded referencing restricted Session ID ${reviewTarget.sessionId}. Only an authorized Platform Admin can lift administrative restrictions.`
    );
    setReviewTarget(null);
  };

  const handleReportSuspicious = (session: DeviceSession) => {
    setActionBanner(
      `Demo Preview: Suspicious activity noted for Session ID ${session.sessionId}. In production, this escalates the Session ID to Platform Admin security logs.`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sessions & Devices"
        description="Inspect active logins, review device metadata, revoke unauthorized sessions, and manage restricted session appeals."
        badge="Demo Security Model (Awaiting Session Registry API)"
      />

      {/* Security Model Distinction Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-1.5">
        <div className="flex items-center gap-2 font-bold">
          <Info className="h-4 w-4 text-amber-700 shrink-0" />
          <span>Demo Mode &amp; Security Boundaries</span>
        </div>
        <p className="leading-relaxed">
          Device entries below are demonstration examples showing how session monitoring works.
          <strong> Revoking a session</strong> ends your own login; <strong>restricting a session</strong> is an administrative hold that only an authorized Admin can lift. Client actions here preview UI state and do not represent server-enforced session blocking yet. Tokens and cookies are never displayed.
        </p>
      </div>

      {actionBanner && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-900">
          {actionBanner}
        </div>
      )}

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Active Sessions"
          value={totalActiveCount}
          subtitle="Current + other signed-in devices"
          icon={MonitorSmartphone}
          tone="blue"
          badge="Demo"
        />
        <StatCard
          title="Current Session"
          value={currentCount}
          subtitle="This active browser session"
          icon={CheckCircle2}
          tone="emerald"
          badge="Demo"
        />
        <StatCard
          title="Other Active Sessions"
          value={otherActiveCount}
          subtitle="Eligible for self-revocation"
          icon={Laptop}
          tone="slate"
          badge="Demo"
        />
        <StatCard
          title="Restricted Sessions"
          value={restrictedCount}
          subtitle="Admin-only lift required"
          icon={Ban}
          tone="rose"
          badge="Demo"
        />
      </div>

      <DeviceNetworkVisual3D activeCount={totalActiveCount} restrictedCount={restrictedCount} />

      {/* Session Cards */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-blue-600" />
          <span>Registered Device Sessions</span>
        </h2>

        {sessions.map((session) => (
          <SessionCard
            key={session.sessionId}
            session={session}
            onRevokeSession={(s) => setRevokeTarget(s)}
            onReportSuspicious={handleReportSuspicious}
            onTerminateOthers={() => setTerminateOthersOpen(true)}
            onSubmitRestrictionReview={(s) => setReviewTarget(s)}
          />
        ))}
      </div>

      {/* Exact Required Confirmation Dialogs */}
      <ConfirmationDialog
        open={Boolean(revokeTarget)}
        title="Revoke Device Session"
        message="Are you sure you want to sign out this device?"
        variant="danger"
        confirmLabel="Sign Out Device"
        onConfirm={confirmSingleRevoke}
        onCancel={() => setRevokeTarget(null)}
      />

      <ConfirmationDialog
        open={terminateOthersOpen}
        title="Terminate Other Sessions"
        message="This will sign out all other devices. Your current session will remain active."
        variant="danger"
        confirmLabel="Sign Out Other Devices"
        onConfirm={confirmTerminateOthers}
        onCancel={() => setTerminateOthersOpen(false)}
      />

      <ConfirmationDialog
        open={Boolean(reviewTarget)}
        title="Submit Restriction Review"
        message="Submit a review request for this restricted session?"
        variant="primary"
        confirmLabel="Submit Review Request"
        onConfirm={confirmReviewRequest}
        onCancel={() => setReviewTarget(null)}
      />
    </div>
  );
}
