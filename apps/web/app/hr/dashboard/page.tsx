"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  Inbox,
  Search,
  PlusCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Lock,
} from "lucide-react";

interface QueueItem {
  id: string;
  uniqueOfferId: string;
  roleTitle: string;
  ctcFixed: number;
  ctcVariable: number;
  joiningDate: string;
  verificationStatus: string;
  duplicateFlag: boolean;
  duplicateReason?: string | null;
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  document?: {
    id: string;
    fileName: string;
    fileSize: number;
  } | null;
}

export default function HRDashboard() {
  const [activeTab, setActiveTab] = useState<"queue" | "lookup" | "issue">("queue");
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Decision state
  const [decisionModal, setDecisionModal] = useState<{
    offer: QueueItem;
    action: "VERIFIED" | "REJECTED";
  } | null>(null);
  const [decisionReason, setDecisionReason] = useState("");

  // Candidate Lookup State
  const [lookupCandidateId, setLookupCandidateId] = useState("");
  const [lookupResults, setLookupResults] = useState<any[] | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  // Direct Issue State
  const [candidateEmail, setCandidateEmail] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [ctcFixed, setCtcFixed] = useState("");
  const [ctcVariable, setCtcVariable] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [issueSuccess, setIssueSuccess] = useState<string | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);

  const loadQueue = async () => {
    try {
      const res = await fetchWithAuth("/api/hr/queue");
      if (res.ok) {
        const data = await res.json();
        setQueue(data.queue || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleDecisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionModal) return;

    await fetchWithAuth(`/api/hr/offers/${decisionModal.offer.id}/verify`, {
      method: "POST",
      body: JSON.stringify({
        status: decisionModal.action,
        reason: decisionReason || "HR verified company records.",
      }),
    });

    setDecisionModal(null);
    setDecisionReason("");
    loadQueue();
  };

  const handleViewDoc = async (offerId: string) => {
    const res = await fetchWithAuth(`/api/offers/${offerId}/document-url`);
    if (res.ok) {
      const data = await res.json();
      window.open(data.url, "_blank");
    } else {
      alert("Unable to view document.");
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupError(null);
    setLookupResults(null);

    try {
      const res = await fetchWithAuth(`/api/hr/candidates/${lookupCandidateId.trim()}/offers`);
      const data = await res.json();

      if (res.ok) {
        setLookupResults(data.consentedOffers || []);
      } else {
        setLookupError(data.message || "Failed to lookup candidate offers.");
      }
    } catch (err: any) {
      setLookupError("Network error occurred during lookup.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleDirectIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssueSuccess(null);
    setIssueError(null);

    try {
      const res = await fetchWithAuth("/api/hr/offers/issue", {
        method: "POST",
        body: JSON.stringify({
          candidateEmail,
          candidateName,
          roleTitle,
          ctcFixed: parseFloat(ctcFixed),
          ctcVariable: ctcVariable ? parseFloat(ctcVariable) : 0,
          joiningDate,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setIssueSuccess(`Official offer #${data.offer.uniqueOfferId.substring(0, 8)} successfully issued!`);
        setCandidateEmail("");
        setCandidateName("");
        setRoleTitle("");
        setCtcFixed("");
        setCtcVariable("");
        setJoiningDate("");
      } else {
        setIssueError(data.message || "Failed to issue offer.");
      }
    } catch (err: any) {
      setIssueError("Network error.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">HR & Recruiter Portal</h1>
        <p className="text-sm text-slate-500">
          Verify candidate-submitted offer claims, check background offers under candidate consent, or issue official offers.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab("queue")}
          className={`flex items-center gap-2 pb-3 px-2 text-sm font-semibold border-b-2 transition ${
            activeTab === "queue"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Inbox className="h-4 w-4" />
          <span>Verification Queue ({queue.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("lookup")}
          className={`flex items-center gap-2 pb-3 px-2 text-sm font-semibold border-b-2 transition ${
            activeTab === "lookup"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Search className="h-4 w-4" />
          <span>Consent-Gated Candidate Lookup</span>
        </button>

        <button
          onClick={() => setActiveTab("issue")}
          className={`flex items-center gap-2 pb-3 px-2 text-sm font-semibold border-b-2 transition ${
            activeTab === "issue"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          <span>Issue Official Direct Offer</span>
        </button>
      </div>

      {/* Tab 1: Verification Queue */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-sm text-slate-400">Loading verification queue...</div>
          ) : queue.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
              <h2 className="text-base font-semibold text-slate-800">Queue is clear!</h2>
              <p className="text-xs text-slate-500">
                All offers submitted under your organization have been verified or rejected.
              </p>
            </div>
          ) : (
            queue.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
              >
                {item.duplicateFlag && (
                  <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg text-xs">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <span className="font-bold">Duplicate Match Warning: </span>
                      <span>{item.duplicateReason}</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">{item.candidate.name}</h3>
                    <p className="text-xs text-slate-500">{item.candidate.email}</p>
                    <p className="text-xs font-semibold text-indigo-700 mt-1">Claimed Role: {item.roleTitle}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewDoc(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View Letter
                    </button>
                    <button
                      onClick={() => setDecisionModal({ offer: item, action: "REJECTED" })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold rounded-lg transition"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      onClick={() => setDecisionModal({ offer: item, action: "VERIFIED" })}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Verify & Approve
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Fixed CTC</span>
                    <span className="font-bold text-slate-800">{formatCurrency(item.ctcFixed)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Variable CTC</span>
                    <span className="font-bold text-slate-800">{formatCurrency(item.ctcVariable)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Joining Date</span>
                    <span className="font-medium text-slate-700">{item.joiningDate}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Consent-Gated Lookup */}
      {activeTab === "lookup" && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 max-w-2xl">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              Candidate Background Offer Lookup
            </h2>
            <p className="text-xs text-slate-500">
              Query whether a candidate holds other verified offers. Results are strictly restricted to offers for which the candidate has granted explicit consent to your organization.
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex gap-2">
            <input
              type="text"
              required
              value={lookupCandidateId}
              onChange={(e) => setLookupCandidateId(e.target.value)}
              placeholder="Paste Candidate User UUID..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 font-mono"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition disabled:opacity-50"
            >
              {lookupLoading ? "Querying..." : "Search"}
            </button>
          </form>

          {lookupError && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-xs">
              <Lock className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <span className="font-bold block">Privacy Gate Enforced:</span>
                <span>{lookupError}</span>
              </div>
            </div>
          )}

          {lookupResults && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Consented Verified Records ({lookupResults.length})
              </h3>
              {lookupResults.length === 0 ? (
                <p className="text-xs text-slate-400">No active offers consented to your organization.</p>
              ) : (
                lookupResults.map((r, i) => (
                  <div key={i} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{r.company}</span>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {r.verificationStatus}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      <span>Role: <strong className="text-slate-800">{r.roleTitle}</strong></span> ·{" "}
                      <span>Joining: {r.joiningDate}</span>
                    </div>
                    {r.consentScope === "ROLE_AND_STATUS_ONLY" ? (
                      <div className="bg-indigo-50 text-indigo-700 text-[11px] p-2 rounded flex items-center gap-1.5">
                        <Lock className="h-3 w-3" />
                        <span>Compensation hidden by candidate consent scope.</span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-700 font-semibold">
                        Fixed CTC: {formatCurrency(r.ctcFixed)} · Variable: {formatCurrency(r.ctcVariable)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Direct Issue Offer */}
      {activeTab === "issue" && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 max-w-xl">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Directly Issue Official Offer</h2>
            <p className="text-xs text-slate-500">
              Offers issued directly by verified company HR are automatically verified in the OfferSentra registry.
            </p>
          </div>

          {issueSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-semibold">
              {issueSuccess}
            </div>
          )}
          {issueError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-semibold">
              {issueError}
            </div>
          )}

          <form onSubmit={handleDirectIssue} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Candidate Email</label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="candidate@gmail.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Candidate Full Name</label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Priya Nair"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Role Title</label>
              <input
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Software Engineer II"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Fixed CTC (₹ INR)</label>
                <input
                  type="number"
                  required
                  value={ctcFixed}
                  onChange={(e) => setCtcFixed(e.target.value)}
                  placeholder="2400000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Variable CTC (₹ INR)</label>
                <input
                  type="number"
                  value={ctcVariable}
                  onChange={(e) => setCtcVariable(e.target.value)}
                  placeholder="300000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Joining Date</label>
              <input
                type="date"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg text-xs shadow-sm transition"
            >
              Issue Auto-Verified Official Offer
            </button>
          </form>
        </div>
      )}

      {/* Decision Modal */}
      {decisionModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900">
              {decisionModal.action === "VERIFIED" ? "Verify Offer" : "Reject Offer Claim"}
            </h3>
            <p className="text-xs text-slate-500">
              Offer for {decisionModal.offer.candidate.name} ({decisionModal.offer.roleTitle}). An immutable audit record will be logged.
            </p>

            <form onSubmit={handleDecisionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Decision Justification / Reason
                </label>
                <textarea
                  required
                  rows={3}
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  placeholder={
                    decisionModal.action === "VERIFIED"
                      ? "Confirmed against HR internal records and candidate ID."
                      : "Candidate was never issued an offer for this department / role."
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDecisionModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg shadow-sm ${
                    decisionModal.action === "VERIFIED"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  Confirm Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
