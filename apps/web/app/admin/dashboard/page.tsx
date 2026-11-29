"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import {
  ShieldAlert,
  AlertOctagon,
  Users,
  Building,
  CheckCircle2,
  Clock,
  ExternalLink,
  Ban,
  Check,
} from "lucide-react";

interface AdminStats {
  totalOffers: number;
  pendingVerification: number;
  verifiedOffers: number;
  duplicateFlagged: number;
  openFraudReports: number;
  blacklistedCount: number;
  totalUsers: number;
  totalOrgs: number;
}

interface FraudReportItem {
  id: string;
  reportedEntityType: string;
  reportedEntityId: string;
  reason: string;
  description: string;
  evidenceUrl?: string | null;
  status: string;
  createdAt: string;
  reporter: {
    id: string;
    name: string;
    role: string;
    email: string;
  };
}

interface BlacklistItem {
  id: string;
  entityType: string;
  entityId: string;
  reason: string;
  decidedAt: string;
  appealStatus: string;
  admin: { name: string; email: string };
  appeals: Array<{
    id: string;
    statement: string;
    status: string;
    submittedAt: string;
    submitter: { name: string; email: string };
  }>;
}

interface OrgItem {
  id: string;
  name: string;
  domain: string;
  verifiedStatus: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<FraudReportItem[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistItem[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Blacklist Modal
  const [blacklistModal, setBlacklistModal] = useState<FraudReportItem | null>(null);
  const [blacklistReason, setBlacklistReason] = useState("");

  const loadAll = async () => {
    try {
      const [statsRes, reportsRes, blacklistRes, orgsRes] = await Promise.all([
        fetchWithAuth("/api/dashboard/admin"),
        fetchWithAuth("/api/fraud-reports"),
        fetchWithAuth("/api/fraud-reports/blacklist/all"),
        fetchWithAuth("/api/organizations"),
      ]);

      if (statsRes.ok) setStats((await statsRes.json()).stats);
      if (reportsRes.ok) setReports((await reportsRes.json()).reports || []);
      if (blacklistRes.ok) setBlacklist((await blacklistRes.json()).blacklist || []);
      if (orgsRes.ok) setOrgs((await orgsRes.json()).organizations || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDismissReport = async (reportId: string) => {
    await fetchWithAuth(`/api/fraud-reports/${reportId}/decision`, {
      method: "POST",
      body: JSON.stringify({ action: "DISMISS", reason: "Dismissed by administrator after evidence review." }),
    });
    loadAll();
  };

  const handleConfirmBlacklist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blacklistModal) return;

    await fetchWithAuth(`/api/fraud-reports/${blacklistModal.id}/decision`, {
      method: "POST",
      body: JSON.stringify({
        action: "BLACKLIST",
        reason: blacklistReason,
      }),
    });

    setBlacklistModal(null);
    setBlacklistReason("");
    loadAll();
  };

  const handleOrgStatus = async (orgId: string, status: "VERIFIED" | "REJECTED") => {
    await fetchWithAuth(`/api/organizations/${orgId}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Governance & Security Administration</h1>
        <p className="text-sm text-slate-500">
          Supervise verification queues, investigate fraud submissions, execute blacklist sanctions, and verify organizations.
        </p>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Total Offers</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stats.totalOffers}</span>
            <span className="text-[11px] text-emerald-600 font-medium">
              {stats.verifiedOffers} verified authenticity
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Pending Verification</span>
            <span className="text-2xl font-black text-amber-600 mt-1 block">{stats.pendingVerification}</span>
            <span className="text-[11px] text-slate-500">Awaiting company action</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Duplicate Flags</span>
            <span className="text-2xl font-black text-indigo-600 mt-1 block">{stats.duplicateFlagged}</span>
            <span className="text-[11px] text-slate-500">SHA-256 / metadata collisions</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Fraud Reports</span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">{stats.openFraudReports}</span>
            <span className="text-[11px] text-rose-600 font-medium">{stats.blacklistedCount} blacklisted entities</span>
          </div>
        </div>
      )}

      {/* Fraud Investigation Queue */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            Fraud Investigation Queue ({reports.filter((r) => r.status === "PENDING_REVIEW").length})
          </h2>
        </div>

        {reports.filter((r) => r.status === "PENDING_REVIEW").length === 0 ? (
          <p className="text-xs text-slate-400 py-4 italic">No pending fraud reports requiring review.</p>
        ) : (
          <div className="space-y-3">
            {reports
              .filter((r) => r.status === "PENDING_REVIEW")
              .map((rep) => (
                <div key={rep.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900">{rep.reason}</span>
                      <span className="text-[11px] text-slate-500 block">
                        Target Entity: <strong className="font-mono text-slate-700">{rep.reportedEntityType} ({rep.reportedEntityId})</strong> · Filed by {rep.reporter.name} ({rep.reporter.role})
                      </span>
                    </div>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Under Review
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-white p-3 rounded border border-slate-200">
                    {rep.description}
                  </p>

                  {rep.evidenceUrl && (
                    <a
                      href={rep.evidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <ExternalLink className="h-3 w-3" /> View Submitted Evidence Link
                    </a>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => handleDismissReport(rep.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
                    >
                      Dismiss Report
                    </button>
                    <button
                      onClick={() => setBlacklistModal(rep)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1"
                    >
                      <Ban className="h-3.5 w-3.5" /> Blacklist Entity
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Organization Verification Approval Queue */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Building className="h-5 w-5 text-indigo-600" />
          Organization Verification Directory ({orgs.length})
        </h2>

        <div className="divide-y divide-slate-100">
          {orgs.map((org) => (
            <div key={org.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-slate-900">{org.name}</span>
                <span className="text-slate-400 block font-mono">domain: {org.domain}</span>
              </div>

              <div className="flex items-center gap-2">
                {org.verifiedStatus === "VERIFIED" ? (
                  <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <>
                    <button
                      onClick={() => handleOrgStatus(org.id, "REJECTED")}
                      className="text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded font-semibold"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleOrgStatus(org.id, "VERIFIED")}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded font-semibold shadow-sm inline-flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Approve Domain
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blacklist Modal */}
      {blacklistModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2 text-rose-600">
              <AlertOctagon className="h-5 w-5" /> Confirm Blacklist Action
            </h3>
            <p className="text-xs text-slate-500">
              Target Entity: {blacklistModal.reportedEntityType} ({blacklistModal.reportedEntityId}). Blacklisted entities are flagged platform-wide and blocked from issuing or verifying offers.
            </p>

            <form onSubmit={handleConfirmBlacklist} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Official Sanction Justification</label>
                <textarea
                  required
                  rows={3}
                  value={blacklistReason}
                  onChange={(e) => setBlacklistReason(e.target.value)}
                  placeholder="e.g. Forged corporate signature and duplicate letter fabrications confirmed."
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBlacklistModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
                >
                  Confirm Blacklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
