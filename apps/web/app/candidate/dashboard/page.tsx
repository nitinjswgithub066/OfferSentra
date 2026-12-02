"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  LifeBuoy,
  Upload,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  Eye,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import LoadingState from "@/components/dashboard/LoadingState";
import ErrorState from "@/components/dashboard/ErrorState";
import EmptyState from "@/components/dashboard/EmptyState";
import ActivityTimeline, { TimelineEntry } from "@/components/dashboard/ActivityTimeline";
import {
  DashboardFloatingOffer3D,
  OfferActivityAreaChart,
  OfferStatusDonutChart,
} from "@/components/dashboard/CandidateVisuals";
import { CandidateUser, OfferItem } from "@/lib/candidateTypes";
import {
  getCandidateMe,
  getCandidateOffers,
  getDemoTickets,
} from "@/lib/candidateService";

export default function CandidateDashboardOverviewPage() {
  const [user, setUser] = useState<CandidateUser | null>(null);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [meData, offersData] = await Promise.all([
        getCandidateMe(),
        getCandidateOffers(),
      ]);
      setUser(meData);
      setOffers(offersData);
    } catch (err: any) {
      setError(err.message || "Unable to load your candidate dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const demoTickets = useMemo(() => getDemoTickets(), []);
  const openTicketsCount = demoTickets.filter(
    (t) => !["Resolved", "Closed"].includes(t.status)
  ).length;

  const stats = useMemo(() => {
    const totalOffers = offers.length;
    const verifiedOffers = offers.filter((o) => o.verificationStatus === "VERIFIED").length;
    const pendingVerification = offers.filter(
      (o) => o.verificationStatus === "PENDING" || o.verificationStatus === "UNDER_REVIEW"
    ).length;
    return { totalOffers, verifiedOffers, pendingVerification };
  }, [offers]);

  const verificationProgressPct = useMemo(() => {
    if (offers.length === 0) return 0;
    const completed = offers.filter(
      (o) => o.verificationStatus === "VERIFIED" || o.verificationStatus === "REJECTED"
    ).length;
    return Math.round((completed / offers.length) * 100);
  }, [offers]);

  const recentActivity: TimelineEntry[] = useMemo(() => {
    const offerEvents: TimelineEntry[] = offers.flatMap((off) =>
      (off.verificationEvents || []).map((ev) => ({
        id: ev.id,
        title: `${off.company.name} — ${ev.action.replace(/_/g, " ")}`,
        description: ev.reason || `${off.roleTitle} verification activity updated.`,
        timestamp: ev.createdAt,
        actor: ev.actor ? `${ev.actor.name} (${ev.actor.role})` : undefined,
        actionType: ev.action,
      }))
    );

    const ticketEvents: TimelineEntry[] = demoTickets.slice(0, 2).map((t) => ({
      id: `demo-tkt-act-${t.id}`,
      title: `Support Ticket (Demo): ${t.demoReference}`,
      description: `${t.subject} · Status: ${t.status}`,
      timestamp: t.updatedAt,
      actor: t.assignedTeam,
      actionType: "CONSENT",
    }));

    return [...offerEvents, ...ticketEvents]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6);
  }, [offers, demoTickets]);

  const pendingActions = useMemo(() => {
    const items: Array<{ id: string; title: string; detail: string; href: string; tone: "amber" | "blue" }> = [];

    for (const off of offers) {
      if (off.duplicateFlag && off.verificationStatus === "PENDING") {
        items.push({
          id: `dup-${off.id}`,
          title: `Duplicate review pending: ${off.company.name}`,
          detail: off.duplicateReason || "Flagged for HR screening review.",
          href: "/candidate/verification",
          tone: "amber",
        });
      }
      if (off.verificationStatus === "VERIFIED" && (off.consents?.length || 0) === 0) {
        items.push({
          id: `consent-${off.id}`,
          title: `No active consent on verified offer (${off.company.name})`,
          detail: "Grant access in Consent Center if a prospective recruiter needs verification.",
          href: "/candidate/consent",
          tone: "blue",
        });
      }
    }

    for (const t of demoTickets) {
      if (t.status === "Waiting for Candidate" || t.status === "In Progress") {
        items.push({
          id: `tkt-${t.id}`,
          title: `Ticket awaiting review: ${t.demoReference} (Demo)`,
          detail: t.subject,
          href: `/candidate/tickets/${t.id}`,
          tone: "blue",
        });
      }
    }

    return items.slice(0, 4);
  }, [offers, demoTickets]);

  if (loading) {
    return <LoadingState label="Loading candidate overview..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const candidateFirstName = user?.name || "Candidate";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${candidateFirstName}`}
        description="Manage your offers, track verification progress, and control your recruitment information."
        actions={
          <>
            <Link
              href="/candidate/consent"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition"
            >
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>Manage Consent</span>
            </Link>
            <Link
              href="/candidate/offers/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition"
            >
              <Upload className="h-4 w-4" />
              <span>Upload New Offer</span>
            </Link>
          </>
        }
      />

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Offers"
          value={stats.totalOffers}
          subtitle="Uploaded or company-issued"
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          title="Verified Offers"
          value={stats.verifiedOffers}
          subtitle="Confirmed by company HR"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Pending Verification"
          value={stats.pendingVerification}
          subtitle="In screening or HR queue"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Open Support Tickets"
          value={openTicketsCount}
          subtitle="Client preview tracker"
          icon={LifeBuoy}
          tone="slate"
          badge="Demo"
        />
      </div>

      {/* Interactive Analytics + 3D Verification Journey */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <OfferStatusDonutChart offers={offers} />
        </div>
        <div className="lg:col-span-7">
          <OfferActivityAreaChart offers={offers} />
        </div>
      </div>

      {/* Verification Journey Progress + 3D Floating Offer */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Offer Verification Progress</h2>
              <p className="text-xs text-slate-500">
                Tracks completed HR verification decisions across your submitted offers.
              </p>
            </div>
            <span className="text-sm font-extrabold text-blue-600 tabular-nums">
              {verificationProgressPct}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
              style={{ width: `${verificationProgressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/candidate/offers/upload"
              className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
            >
              Upload New Offer
            </Link>
            <Link
              href="/candidate/offers"
              className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
            >
              View My Offers
            </Link>
            <Link
              href="/candidate/consent"
              className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
            >
              Manage Consent
            </Link>
            <Link
              href="/candidate/tickets/new"
              className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
            >
              Create Support Ticket
            </Link>
          </div>
        </div>
        <div className="md:col-span-4">
          <DashboardFloatingOffer3D />
        </div>
      </div>

      {/* Bottom Columns: Recent Offers, Recent Activity & Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Offers */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Offers</h2>
            <Link
              href="/candidate/offers"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {offers.length === 0 ? (
            <EmptyState
              title="No offers uploaded yet"
              description="Upload your recruitment offer letter to begin SHA-256 screening and company verification."
              illustration={<DashboardFloatingOffer3D />}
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
            <div className="divide-y divide-slate-100">
              {offers.slice(0, 5).map((offer) => (
                <div
                  key={offer.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{offer.company.name}</p>
                    <p className="text-xs text-slate-600">
                      {offer.roleTitle} · Submitted {new Date(offer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={offer.verificationStatus} />
                    <Link
                      href="/candidate/offers"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      <Eye className="h-3 w-3" /> Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Pending Actions + Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Pending Actions</h2>
            {pendingActions.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">
                No urgent items waiting on your action.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingActions.map((act) => (
                  <Link
                    key={act.id}
                    href={act.href}
                    className={`block rounded-lg border p-3 text-xs transition ${
                      act.tone === "amber"
                        ? "border-amber-200 bg-amber-50/70 hover:bg-amber-50"
                        : "border-blue-100 bg-blue-50/50 hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <AlertTriangle
                        className={`h-3.5 w-3.5 shrink-0 ${
                          act.tone === "amber" ? "text-amber-600" : "text-blue-600"
                        }`}
                      />
                      <span>{act.title}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{act.detail}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
              <Link
                href="/candidate/verification"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Timeline
              </Link>
            </div>
            <ActivityTimeline items={recentActivity} />
          </div>
        </div>
      </div>
    </div>
  );
}
