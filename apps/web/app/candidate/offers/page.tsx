"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Upload, LayoutGrid, Table2, X, ExternalLink, AlertTriangle } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import OfferCard from "@/components/dashboard/OfferCard";
import OfferTable from "@/components/dashboard/OfferTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ActivityTimeline, { TimelineEntry } from "@/components/dashboard/ActivityTimeline";
import EmptyState from "@/components/dashboard/EmptyState";
import LoadingState from "@/components/dashboard/LoadingState";
import ErrorState from "@/components/dashboard/ErrorState";
import SelectField from "@/components/dashboard/SelectField";
import { OfferStack3D } from "@/components/dashboard/CandidateVisuals";
import { OfferItem } from "@/lib/candidateTypes";
import {
  getCandidateOfferDetail,
  getCandidateOffers,
  getCandidatePreferences,
  getOfferSignedDocumentUrl,
  updateOfferEmploymentStatus,
} from "@/lib/candidateService";
import { formatCurrency } from "@/lib/utils";

export default function CandidateOffersPage() {
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [companyFilter, setCompanyFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [compactTables, setCompactTables] = useState(false);

  const [detailOffer, setDetailOffer] = useState<OfferItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadOffers = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await getCandidateOffers();
      setOffers(data);
    } catch (err: any) {
      if (!silent) {
        setError(err.message || "Failed to load offers.");
      } else {
        setActionError(err.message || "Failed to refresh offers.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const prefs = getCandidatePreferences();
    setViewMode(prefs.defaultOffersView);
    setCompactTables(prefs.compactTables);
    loadOffers();
  }, []);

  const companies = useMemo(() => {
    const names = Array.from(new Set(offers.map((o) => o.company.name)));
    return names.sort();
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers
      .filter((o) => {
        if (statusFilter !== "ALL" && o.verificationStatus !== statusFilter) return false;
        if (companyFilter !== "ALL" && o.company.name !== companyFilter) return false;
        if (
          q &&
          !o.company.name.toLowerCase().includes(q) &&
          !o.roleTitle.toLowerCase().includes(q) &&
          !o.uniqueOfferId.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? -diff : diff;
      });
  }, [offers, search, statusFilter, companyFilter, sortOrder]);

  const handleStatusChange = async (offerId: string, newStatus: string) => {
    setActionError(null);
    try {
      await updateOfferEmploymentStatus(offerId, newStatus);
      await loadOffers(true);
      if (detailOffer?.id === offerId) {
        const refreshed = await getCandidateOfferDetail(offerId);
        if (refreshed) setDetailOffer(refreshed);
      }
    } catch (err: any) {
      setActionError(err.message || "Unable to update employment status.");
    }
  };

  const handleViewDoc = async (offerId: string) => {
    setActionError(null);
    try {
      const data = await getOfferSignedDocumentUrl(offerId);
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err: any) {
      setActionError(err.message || "Unable to open private document URL.");
    }
  };

  const openDetailModal = async (offer: OfferItem) => {
    setDetailOffer(offer);
    setDetailLoading(true);
    try {
      const full = await getCandidateOfferDetail(offer.id);
      if (full) setDetailOffer(full);
    } finally {
      setDetailLoading(false);
    }
  };

  const detailTimeline: TimelineEntry[] = (detailOffer?.verificationEvents || []).map((ev) => ({
    id: ev.id,
    title: ev.action.replace(/_/g, " "),
    description: ev.reason || "Status recorded.",
    timestamp: ev.createdAt,
    actor: ev.actor ? `${ev.actor.name} (${ev.actor.role})` : undefined,
    actionType: ev.action,
  }));

  if (loading) return <LoadingState label="Loading your offer letters..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadOffers()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Offers"
        description="Search, filter, inspect verification decisions, and update your employment status independently."
        actions={
          <Link
            href="/candidate/offers/upload"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Offer</span>
          </Link>
        }
      />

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

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, ID..."
              aria-label="Search offers"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <SelectField
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by verification status"
            className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Verification Statuses</option>
            <option value="PENDING">Submitted / Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
            <option value="EXPIRED">Expired</option>
          </SelectField>

          <SelectField
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            aria-label="Filter by organization"
            className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Organizations</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
            aria-label="Sort by submission date"
            className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="newest">Newest Submitted First</option>
            <option value="oldest">Oldest Submitted First</option>
          </SelectField>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 self-end lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              viewMode === "table" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
            }`}
          >
            <Table2 className="h-3.5 w-3.5" /> Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              viewMode === "cards" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Cards
          </button>
        </div>
      </div>

      {filteredOffers.length === 0 ? (
        <EmptyState
          title="No matching offers found"
          description={
            offers.length === 0
              ? "You haven't uploaded any recruitment offers yet."
              : "Adjust your search or filters to view your offers."
          }
          illustration={<OfferStack3D />}
          action={
            <Link
              href="/candidate/offers/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Upload className="h-3.5 w-3.5" /> Upload Offer Letter
            </Link>
          }
        />
      ) : viewMode === "table" ? (
        <OfferTable
          offers={filteredOffers}
          compact={compactTables}
          onViewDetail={openDetailModal}
          onViewDocument={handleViewDoc}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onStatusChange={handleStatusChange}
              onViewDocument={handleViewDoc}
              onSelectDetail={openDetailModal}
            />
          ))}
        </div>
      )}

      {/* Offer Detail Modal / Drawer */}
      {detailOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {detailOffer.company.name} — {detailOffer.roleTitle}
                </h2>
                <p className="text-xs font-mono text-slate-400">
                  Offer ID: {detailOffer.uniqueOfferId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOffer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close detail view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailOffer.duplicateFlag && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-bold">Potential Duplicate Match — Review Required</p>
                  <p className="mt-0.5">
                    {detailOffer.duplicateReason}. Duplicate screening flags potential matches for authorized HR review and does not conclude fraud on its own.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 rounded-xl p-4 border border-slate-100">
              <div>
                <span className="text-slate-400 block">Fixed CTC</span>
                <span className="font-bold text-slate-900">{formatCurrency(detailOffer.ctcFixed)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Variable CTC</span>
                <span className="font-bold text-slate-900">{formatCurrency(detailOffer.ctcVariable)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Joining Date</span>
                <span className="font-semibold text-slate-800">{detailOffer.joiningDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">Verification Status</span>
                <StatusBadge status={detailOffer.verificationStatus} />
              </div>
              <div>
                <label className="text-slate-400 block mb-1" htmlFor="detail-emp-status">
                  Employment Status
                </label>
                <SelectField
                  id="detail-emp-status"
                  value={detailOffer.employmentStatus}
                  onChange={(e) => handleStatusChange(detailOffer.id, e.target.value)}
                  className="text-xs font-semibold bg-white border border-slate-200 rounded-lg pl-2.5 py-1"
                >
                  <option value="OFFERED">Offered</option>
                  <option value="ACCEPTED">Accepted</option>
                  <option value="DECLINED">Declined</option>
                  <option value="WITHDRAWN">Withdrawn</option>
                  <option value="JOINED">Joined</option>
                </SelectField>
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => handleViewDoc(detailOffer.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Signed Letter
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Verification Audit Timeline
              </h3>
              {detailLoading ? (
                <p className="text-xs text-slate-400">Loading audit events...</p>
              ) : (
                <ActivityTimeline items={detailTimeline} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
