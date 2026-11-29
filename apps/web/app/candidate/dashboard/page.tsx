"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  FileText,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  Lock,
  ExternalLink,
  Shield,
} from "lucide-react";

interface OfferItem {
  id: string;
  uniqueOfferId: string;
  roleTitle: string;
  ctcFixed: number;
  ctcVariable: number;
  joiningDate: string;
  verificationStatus: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "EXPIRED";
  employmentStatus: "OFFERED" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "JOINED";
  duplicateFlag: boolean;
  duplicateReason?: string | null;
  company: {
    id: string;
    name: string;
    domain: string;
    verifiedStatus: string;
  };
  consents: Array<{
    id: string;
    scope: string;
    grantedAt: string;
    granteeOrg: { id: string; name: string };
  }>;
}

interface OrgItem {
  id: string;
  name: string;
  domain: string;
}

export default function CandidateDashboard() {
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConsentOffer, setActiveConsentOffer] = useState<OfferItem | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [selectedScope, setSelectedScope] = useState("ROLE_AND_STATUS_ONLY");
  const [consentError, setConsentError] = useState("");

  const loadData = async () => {
    try {
      const [offersRes, orgsRes] = await Promise.all([
        fetchWithAuth("/api/offers"),
        fetchWithAuth("/api/organizations"),
      ]);

      if (offersRes.ok) {
        const data = await offersRes.json();
        setOffers(data.offers || []);
      }
      if (orgsRes.ok) {
        const data = await orgsRes.json();
        setOrgs(data.organizations || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (offerId: string, newStatus: string) => {
    await fetchWithAuth(`/api/offers/${offerId}/employment-status`, {
      method: "PATCH",
      body: JSON.stringify({ employmentStatus: newStatus }),
    });
    loadData();
  };

  const handleViewDoc = async (offerId: string) => {
    const res = await fetchWithAuth(`/api/offers/${offerId}/document-url`);
    if (res.ok) {
      const data = await res.json();
      window.open(data.url, "_blank");
    } else {
      alert("Failed to generate private view link.");
    }
  };

  const handleGrantConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConsentOffer || !selectedOrgId) return;

    setConsentError("");
    const res = await fetchWithAuth(`/api/offers/${activeConsentOffer.id}/consent`, {
      method: "POST",
      body: JSON.stringify({
        granteeOrgId: selectedOrgId,
        scope: selectedScope,
      }),
    });

    if (res.ok) {
      setActiveConsentOffer(null);
      setSelectedOrgId("");
      loadData();
    } else {
      const data = await res.json();
      setConsentError(data.message || "Failed to grant consent.");
    }
  };

  const handleRevokeConsent = async (consentId: string) => {
    await fetchWithAuth(`/api/offers/consent/${consentId}`, { method: "DELETE" });
    loadData();
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Offer Portal</h1>
          <p className="text-sm text-slate-500">
            Manage your recruitment offers, privacy consent gates, and authenticity status.
          </p>
        </div>
        <Link
          href="/candidate/offers/upload"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg text-sm shadow-sm transition"
        >
          <Upload className="h-4 w-4" />
          <span>Upload Offer Letter</span>
        </Link>
      </div>

      {/* Offers Listing */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Loading your offer records...</div>
      ) : offers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <FileText className="h-12 w-12 text-slate-300 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-800">No offers uploaded yet</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Upload your official offer letter to initiate verification with the hiring company.
          </p>
          <Link
            href="/candidate/offers/upload"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            Upload Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 hover:border-slate-300 transition"
            >
              {/* Duplicate Detection Warning Banner */}
              {offer.duplicateFlag && (
                <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-lg text-xs">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <span className="font-bold">Duplicate Match Flagged: </span>
                    <span>{offer.duplicateReason}</span>
                    <span className="block text-slate-600 mt-0.5">
                      This offer has been sent to company HR for verification and duplicate resolution.
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-slate-900">{offer.company.name}</span>
                    {offer.company.verifiedStatus === "VERIFIED" && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Verified Org
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 font-medium">{offer.roleTitle}</p>
                  <p className="text-xs text-slate-400">Offer ID: #{offer.uniqueOfferId.substring(0, 8)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Verification Status Badge */}
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">
                      Verification
                    </span>
                    {offer.verificationStatus === "VERIFIED" ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full text-xs">
                        <CheckCircle className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : offer.verificationStatus === "REJECTED" ? (
                      <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 font-bold px-2.5 py-1 rounded-full text-xs">
                        <XCircle className="h-3.5 w-3.5" /> Rejected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-full text-xs">
                        <Clock className="h-3.5 w-3.5" /> Pending Verification
                      </span>
                    )}
                  </div>

                  {/* Employment Status Selector */}
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">
                      Employment
                    </span>
                    <select
                      value={offer.employmentStatus}
                      onChange={(e) => handleStatusChange(offer.id, e.target.value)}
                      className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="OFFERED">Offered</option>
                      <option value="ACCEPTED">Accepted</option>
                      <option value="DECLINED">Declined</option>
                      <option value="WITHDRAWN">Withdrawn</option>
                      <option value="JOINED">Joined</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Offer Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block">Fixed CTC</span>
                  <span className="font-bold text-slate-800 text-sm">{formatCurrency(offer.ctcFixed)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Variable CTC</span>
                  <span className="font-bold text-slate-800 text-sm">{formatCurrency(offer.ctcVariable)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Joining Date</span>
                  <span className="font-medium text-slate-700 text-sm">{offer.joiningDate}</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleViewDoc(offer.id)}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-semibold p-1.5 rounded-lg hover:bg-indigo-50 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Preview Document
                  </button>
                </div>
              </div>

              {/* Consent Management Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5 text-indigo-600" />
                    Consent Gates (Who can view this offer)
                  </span>
                  <button
                    onClick={() => setActiveConsentOffer(offer)}
                    className="text-xs text-indigo-600 hover:underline font-semibold"
                  >
                    + Grant New Company Access
                  </button>
                </div>

                {offer.consents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    No active consents. Prospective employers cannot see this offer during background queries.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {offer.consents.map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full text-xs font-medium"
                      >
                        <Lock className="h-3 w-3 text-slate-400" />
                        <span>{c.granteeOrg.name}</span>
                        <span className="text-[10px] bg-slate-200 text-slate-600 px-1 rounded">
                          {c.scope === "ROLE_AND_STATUS_ONLY" ? "Role Only" : "Full CTC"}
                        </span>
                        <button
                          onClick={() => handleRevokeConsent(c.id)}
                          className="text-slate-400 hover:text-red-600 font-bold ml-1"
                          title="Revoke access"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grant Consent Modal */}
      {activeConsentOffer && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900">
              Grant Consent for {activeConsentOffer.company.name} Offer
            </h3>
            <p className="text-xs text-slate-500">
              Select which organization is authorized to verify that you hold this offer during their recruitment process.
            </p>

            {consentError && (
              <div className="bg-rose-50 text-rose-700 text-xs p-2.5 rounded-lg">{consentError}</div>
            )}

            <form onSubmit={handleGrantConsent} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Authorized Company</label>
                <select
                  required
                  value={selectedOrgId}
                  onChange={(e) => setSelectedOrgId(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select a company...</option>
                  {orgs
                    .filter((o) => o.id !== activeConsentOffer.company.id)
                    .map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name} ({org.domain})
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Sharing Scope</label>
                <select
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ROLE_AND_STATUS_ONLY">
                    Role & Status Only (Strictly hides salary numbers)
                  </option>
                  <option value="FULL_COMPENSATION">
                    Full Compensation (Permits company to view CTC numbers)
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveConsentOffer(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  Authorize Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
