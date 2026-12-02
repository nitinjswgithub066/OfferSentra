"use client";

import { useEffect, useState } from "react";
import { Lock, Plus, ShieldCheck, Trash2 } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmationDialog from "@/components/dashboard/ConfirmationDialog";
import LoadingState from "@/components/dashboard/LoadingState";
import ErrorState from "@/components/dashboard/ErrorState";
import EmptyState from "@/components/dashboard/EmptyState";
import SelectField from "@/components/dashboard/SelectField";
import { ConsentFlowDiagram } from "@/components/dashboard/CandidateVisuals";
import { ConsentItem, OfferItem, OrgItem } from "@/lib/candidateTypes";
import {
  formatOrgWithHR,
  getCandidateOfferDetail,
  getCandidateOffers,
  getCandidatePreferences,
  getOrganizations,
  grantOfferConsent,
  revokeOfferConsent,
} from "@/lib/candidateService";

interface EnrichedConsent extends ConsentItem {
  offerTitle: string;
  issuingCompany: string;
  verificationStatus: string;
}

export default function ConsentCenterPage() {
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [detailedOffers, setDetailedOffers] = useState<OfferItem[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [grantModalOpen, setGrantModalOpen] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [selectedScope, setSelectedScope] = useState("ROLE_AND_STATUS_ONLY");
  const [grantError, setGrantError] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [requireConfirm, setRequireConfirm] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState<EnrichedConsent | null>(null);

  const loadConsentData = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const [offerList, orgList] = await Promise.all([
        getCandidateOffers(),
        getOrganizations(),
      ]);
      setOffers(offerList);
      setOrgs(orgList);

      const details = await Promise.all(
        offerList.map((o) => getCandidateOfferDetail(o.id).catch(() => o))
      );
      setDetailedOffers(details.filter((d): d is OfferItem => Boolean(d)));
    } catch (err: any) {
      if (!silent) {
        setError(err.message || "Failed to load consent permissions.");
      } else {
        setActionError(err.message || "Failed to refresh consent permissions.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const prefs = getCandidatePreferences();
    setSelectedScope(prefs.defaultConsentScope);
    setRequireConfirm(prefs.requireConsentConfirmation);
    loadConsentData();
  }, []);

  const allConsents: EnrichedConsent[] = detailedOffers.flatMap((off) =>
    (off.consents || []).map((c) => ({
      ...c,
      offerTitle: off.roleTitle,
      issuingCompany: off.company.name,
      verificationStatus: off.verificationStatus,
    }))
  );

  const activeConsents = allConsents.filter((c) => !c.revokedAt);
  const consentHistory = allConsents.filter((c) => Boolean(c.revokedAt));

  const handleGrantConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOfferId || !selectedOrgId) return;
    setGrantError("");
    setSubmitting(true);
    try {
      await grantOfferConsent(selectedOfferId, selectedOrgId, selectedScope);
      setGrantModalOpen(false);
      setSelectedOfferId("");
      setSelectedOrgId("");
      await loadConsentData();
    } catch (err: any) {
      setGrantError(err.message || "Unable to grant consent.");
    } finally {
      setSubmitting(false);
    }
  };

  const executeRevoke = async (consent: EnrichedConsent) => {
    setActionError(null);
    setSubmitting(true);
    try {
      await revokeOfferConsent(consent.id);
      setRevokeTarget(null);
      await loadConsentData(true);
    } catch (err: any) {
      setActionError(err.message || "Failed to revoke consent.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmRevoke = async () => {
    if (!revokeTarget) return;
    await executeRevoke(revokeTarget);
  };

  const formatScopeLabel = (scope: string) => {
    if (scope === "ROLE_AND_STATUS_ONLY") return "Role & Status Only (Hides Salary)";
    if (scope === "FULL_COMPENSATION") return "Full Compensation";
    if (scope === "ALL") return "All Offer Details";
    return scope;
  };

  if (loading) return <LoadingState label="Loading Consent Center..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadConsentData()} />;

  const chosenOffer = offers.find((o) => o.id === selectedOfferId);
  const selectedGranteeOrg = orgs.find((o) => o.id === selectedOrgId);
  const orgLookupMap = new Map(orgs.map((o) => [o.id, o]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consent Center"
        description="Control which external organizations can verify your offers and choose the exact disclosure scope."
        actions={
          offers.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedOfferId(offers[0].id);
                setSelectedOrgId("");
                setSelectedScope(getCandidatePreferences().defaultConsentScope);
                setGrantError("");
                setGrantModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition"
            >
              <Plus className="h-4 w-4" />
              <span>Grant New Consent</span>
            </button>
          )
        }
      />

      <ConsentFlowDiagram activeCount={activeConsents.length} revokedCount={consentHistory.length} />

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-rose-600 hover:text-rose-800 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Consents */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Active Consent Grants</h2>
            <p className="text-xs text-slate-500">
              Active until explicitly revoked by you. Revocation immediately disables HR lookup access.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-700">
            {activeConsents.length} Active
          </span>
        </div>

        {activeConsents.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No active consent permissions"
            description="Prospective organizations cannot look up your offers unless you grant explicit permission here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {activeConsents.map((consent) => {
              const orgDetails = orgLookupMap.get(consent.granteeOrg.id);
              const connectedHrs = (orgDetails?.members || []).map((m) => m.name);

              return (
                <div
                  key={consent.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {consent.granteeOrg.name}
                      </span>
                      {connectedHrs.length > 0 && (
                        <span className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                          HR: {connectedHrs.join(", ")}
                        </span>
                      )}
                      <StatusBadge status="Active" customLabel="Consent Granted" />
                    </div>
                    <p className="text-xs text-slate-600">
                      Offer: <strong>{consent.issuingCompany}</strong> ({consent.offerTitle})
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Scope: <strong className="text-slate-600">{formatScopeLabel(consent.scope)}</strong> ·
                      Granted {new Date(consent.grantedAt).toLocaleString()} · Expiry: Until revoked
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      if (requireConfirm) {
                        setRevokeTarget(consent);
                      } else {
                        executeRevoke(consent);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 transition self-start sm:self-center disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Revoke Consent
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Consent History (Revoked Grants) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Consent History (Revoked)</h2>
        {consentHistory.length === 0 ? (
          <p className="text-xs text-slate-400">No revoked consent entries yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {consentHistory.map((consent) => (
              <div key={consent.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-800">{consent.granteeOrg.name}</span>
                  <span className="text-slate-500">
                    ({consent.issuingCompany} — {consent.offerTitle})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="Revoked" />
                  <span className="text-[11px] text-slate-400">
                    Revoked {consent.revokedAt ? new Date(consent.revokedAt).toLocaleString() : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grant Consent Modal */}
      {grantModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Grant Organization Consent</h3>
            <p className="text-xs text-slate-500">
              Authorize a hiring organization to view verified details for one of your offers.
            </p>

            {grantError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
                {grantError}
              </div>
            )}

            <form onSubmit={handleGrantConsent} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="consent-offer">
                  Select Offer
                </label>
                <SelectField
                  id="consent-offer"
                  required
                  value={selectedOfferId}
                  onChange={(e) => setSelectedOfferId(e.target.value)}
                  className="rounded-lg border border-slate-300 pl-3 py-2 text-xs bg-white"
                >
                  {offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.company.name} — {o.roleTitle} ({o.verificationStatus})
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700" htmlFor="consent-org">
                  Grantee Organization (with Connected HR)
                </label>
                <SelectField
                  id="consent-org"
                  required
                  value={selectedOrgId}
                  onChange={(e) => setSelectedOrgId(e.target.value)}
                  className="rounded-lg border border-slate-300 pl-3 py-2 text-xs bg-white"
                >
                  <option value="">Choose organization...</option>
                  {orgs
                    .filter((o) => !chosenOffer || o.id !== chosenOffer.company.id)
                    .map((org) => (
                      <option key={org.id} value={org.id}>
                        {formatOrgWithHR(org)}
                      </option>
                    ))}
                </SelectField>

                {selectedGranteeOrg && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
                    <span className="font-semibold text-slate-900">
                      {selectedGranteeOrg.name} ({selectedGranteeOrg.domain})
                    </span>
                    <span className="block text-slate-500 mt-0.5">
                      {selectedGranteeOrg.members && selectedGranteeOrg.members.length > 0
                        ? `Connected HR: ${selectedGranteeOrg.members
                            .map((m) => `${m.name} (${m.role})`)
                            .join(", ")}`
                        : "Connected HR: No HR account registered under this company yet."}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700" htmlFor="consent-scope">
                  Permitted Information Scope
                </label>
                <SelectField
                  id="consent-scope"
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="rounded-lg border border-slate-300 pl-3 py-2 text-xs bg-white"
                >
                  <option value="ROLE_AND_STATUS_ONLY">Role &amp; Status Only (Hides compensation)</option>
                  <option value="FULL_COMPENSATION">Full Compensation (Permits CTC figures)</option>
                  <option value="ALL">All Details</option>
                </SelectField>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGrantModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {submitting ? "Authorizing..." : "Grant Consent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(revokeTarget)}
        title="Revoke Consent Access"
        message={
          revokeTarget
            ? `Revoke ${revokeTarget.granteeOrg.name}'s access to your ${revokeTarget.issuingCompany} (${revokeTarget.offerTitle}) offer? Access stops immediately.`
            : ""
        }
        variant="danger"
        confirmLabel="Revoke Access"
        loading={submitting}
        onConfirm={confirmRevoke}
        onCancel={() => setRevokeTarget(null)}
      />
    </div>
  );
}
