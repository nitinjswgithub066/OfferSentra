"use client";

import { useState } from "react";
import {
  Laptop,
  Smartphone,
  Tablet,
  Copy,
  Check,
  MapPin,
  Clock,
  ShieldAlert,
  LogOut,
  Flag,
  FileCheck2,
} from "lucide-react";
import { DeviceSession } from "@/lib/candidateTypes";
import StatusBadge from "./StatusBadge";

interface SessionCardProps {
  session: DeviceSession;
  onRevokeSession: (session: DeviceSession) => void;
  onReportSuspicious: (session: DeviceSession) => void;
  onTerminateOthers: () => void;
  onSubmitRestrictionReview: (session: DeviceSession) => void;
}

export default function SessionCard({
  session,
  onRevokeSession,
  onReportSuspicious,
  onTerminateOthers,
  onSubmitRestrictionReview,
}: SessionCardProps) {
  const [copied, setCopied] = useState(false);

  const DeviceIcon =
    session.deviceType === "Mobile"
      ? Smartphone
      : session.deviceType === "Tablet"
      ? Tablet
      : Laptop;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(session.sessionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div
      className={`bg-white rounded-xl border p-5 shadow-sm space-y-4 ${
        session.status === "Restricted"
          ? "border-rose-200"
          : session.status === "Current"
          ? "border-emerald-200"
          : "border-slate-200"
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
              session.status === "Restricted"
                ? "bg-rose-50 text-rose-600 border border-rose-200"
                : session.status === "Current"
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                : "bg-slate-100 text-slate-700 border border-slate-200"
            }`}
          >
            <DeviceIcon className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{session.deviceName}</h3>
              <StatusBadge status={session.status} />
            </div>
            <p className="text-xs text-slate-600">
              {session.browser} · {session.os} ({session.deviceType})
            </p>
          </div>
        </div>

        {/* Copyable Session ID */}
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono text-slate-700">
          <span className="text-slate-400">ID:</span>
          <span>{session.sessionId}</span>
          <button
            type="button"
            onClick={handleCopyId}
            className="ml-1 text-slate-500 hover:text-blue-600 p-0.5"
            aria-label={`Copy session ID ${session.sessionId}`}
            title="Copy Session ID"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-y border-slate-100 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <div>
            <span className="block text-[10px] text-slate-400 uppercase">Location &amp; IP</span>
            <span className="font-medium text-slate-700">
              {session.approximateLocation} · {session.ipMasked}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <div>
            <span className="block text-[10px] text-slate-400 uppercase">First Login</span>
            <span className="font-medium text-slate-700">
              {new Date(session.firstLoginAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <div>
            <span className="block text-[10px] text-slate-400 uppercase">Last Active</span>
            <span className="font-medium text-slate-700">
              {new Date(session.lastActiveAt).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Restricted Session Info */}
      {session.status === "Restricted" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-900 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <span>Administrative Restriction Active</span>
          </div>
          <p>{session.restrictionReason}</p>
          {session.restrictedAt && (
            <p className="text-[11px] text-rose-700">
              Restricted on {new Date(session.restrictedAt).toLocaleString()} · Only an authorized Platform Admin can lift this restriction.
            </p>
          )}
          {session.reviewRequestStatus && session.reviewRequestStatus !== "NONE" && (
            <p className="inline-flex items-center gap-1 rounded bg-white border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
              <FileCheck2 className="h-3 w-3" /> Review Request Status: {session.reviewRequestStatus}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {session.status === "Current" && (
          <button
            type="button"
            onClick={onTerminateOthers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Terminate Other Active Sessions</span>
          </button>
        )}

        {session.status === "Active" && (
          <>
            <button
              type="button"
              onClick={() => onReportSuspicious(session)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 transition"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report Suspicious Activity</span>
            </button>
            <button
              type="button"
              onClick={() => onRevokeSession(session)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Revoke Session</span>
            </button>
          </>
        )}

        {session.status === "Restricted" && (
          <button
            type="button"
            disabled={session.reviewRequestStatus === "SUBMITTED"}
            onClick={() => onSubmitRestrictionReview(session)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition disabled:opacity-50"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>
              {session.reviewRequestStatus === "SUBMITTED"
                ? "Review Request Submitted (Demo)"
                : "Request Admin Review"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
