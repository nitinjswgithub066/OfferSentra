"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import SelectField from "@/components/dashboard/SelectField";
import ActivityTimeline, { TimelineEntry } from "@/components/dashboard/ActivityTimeline";
import LoadingState from "@/components/dashboard/LoadingState";
import ErrorState from "@/components/dashboard/ErrorState";
import EmptyState from "@/components/dashboard/EmptyState";
import { VerificationWorkflowDiagram } from "@/components/dashboard/CandidateVisuals";
import { OfferItem } from "@/lib/candidateTypes";
import { getCandidateOfferDetail, getCandidateOffers } from "@/lib/candidateService";

export default function VerificationHistoryPage() {
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [selectedOffer, setSelectedOffer] = useState<OfferItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOffers = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getCandidateOffers();
      setOffers(list);
      if (list.length > 0) {
        const firstId = list[0].id;
        setSelectedId(firstId);
        const full = await getCandidateOfferDetail(firstId);
        setSelectedOffer(full || list[0]);
      }
    } catch (err: any) {
      setError(err.message || "Unable to fetch verification history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const handleSelectOffer = async (offerId: string) => {
    setSelectedId(offerId);
    const full = await getCandidateOfferDetail(offerId);
    if (full) {
      setSelectedOffer(full);
    } else {
      setSelectedOffer(offers.find((o) => o.id === offerId) || null);
    }
  };

  const timelineItems: TimelineEntry[] = (selectedOffer?.verificationEvents || []).map((ev) => ({
    id: ev.id,
    title: ev.action.replace(/_/g, " "),
    description: ev.reason || "Verification milestone recorded.",
    timestamp: ev.createdAt,
    actor: ev.actor ? `${ev.actor.name} (${ev.actor.role})` : undefined,
    actionType: ev.action,
  }));

  if (loading) return <LoadingState label="Loading verification history..." />;
  if (error) return <ErrorState message={error} onRetry={loadOffers} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification History"
        description="Inspect step-by-step document screening, duplicate checks, HR review stages, and immutable audit events."
        actions={
          offers.length > 0 && (
            <SelectField
              value={selectedId}
              onChange={(e) => handleSelectOffer(e.target.value)}
              aria-label="Select offer to inspect"
              className="rounded-lg border border-slate-200 bg-white pl-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              {offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.company.name} — {o.roleTitle}
                </option>
              ))}
            </SelectField>
          )
        }
      />

      {offers.length === 0 ? (
        <EmptyState
          title="No verification history available"
          description="Submit an offer letter to view real-time screening stages and HR review audit events."
          action={
            <Link
              href="/candidate/offers/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Offer
            </Link>
          }
        />
      ) : (
        <>
          <VerificationWorkflowDiagram offer={selectedOffer} />

          {selectedOffer && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Audit Ledger — {selectedOffer.company.name} ({selectedOffer.roleTitle})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Append-only verification events stored in Neon PostgreSQL.
                  </p>
                </div>
                <StatusBadge status={selectedOffer.verificationStatus} />
              </div>

              <ActivityTimeline items={timelineItems} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
