"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  FileSearch,
  CopyCheck,
  Building2,
  ShieldCheck,
  Lock,
  Laptop,
  Smartphone,
  LifeBuoy,
  UploadCloud,
  Layers,
  Info,
} from "lucide-react";
import { OfferItem, SupportTicket } from "@/lib/candidateTypes";

// ==========================================
// 1. Offer Status Donut Chart (Interactive SVG)
// ==========================================

export function OfferStatusDonutChart({ offers }: { offers: OfferItem[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const slices = useMemo(() => {
    const verified = offers.filter((o) => o.verificationStatus === "VERIFIED").length;
    const requiresInfo = offers.filter(
      (o) =>
        o.verificationStatus === "EXPIRED" ||
        (o.duplicateFlag &&
          (o.verificationStatus === "PENDING" || o.verificationStatus === "UNDER_REVIEW"))
    ).length;
    const pending = offers.filter(
      (o) =>
        !o.duplicateFlag &&
        (o.verificationStatus === "PENDING" || o.verificationStatus === "UNDER_REVIEW")
    ).length;
    const rejected = offers.filter((o) => o.verificationStatus === "REJECTED").length;

    return [
      { label: "Verified Offers", value: verified, color: "#10B981", bgClass: "bg-emerald-500" },
      { label: "Pending Verification", value: pending, color: "#F59E0B", bgClass: "bg-amber-500" },
      { label: "Rejected Offers", value: rejected, color: "#EF4444", bgClass: "bg-rose-500" },
      { label: "Needs Review / Expired", value: requiresInfo, color: "#3B82F6", bgClass: "bg-blue-500" },
    ];
  }, [offers]);

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Offer Status Distribution</h3>
          <p className="text-xs text-slate-500">Based on your uploaded offer records</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
          Live Offers
        </span>
      </div>

      {total === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400">
          No offer records yet. Upload an offer to populate status distribution.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
          <div className="relative h-40 w-40 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Offer status donut chart">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="18" />
              {slices.map((slice, idx) => {
                if (slice.value === 0) return null;
                const percent = slice.value / total;
                const dashLength = percent * circumference;
                const dashOffset = -cumulativePercent * circumference;
                cumulativePercent += percent;
                const isHovered = hoveredIdx === idx;

                return (
                  <circle
                    key={slice.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isHovered ? 22 : 18}
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {hoveredIdx !== null ? slices[hoveredIdx].value : offers.length}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 max-w-[74px] leading-tight">
                {hoveredIdx !== null ? slices[hoveredIdx].label : "Total Offers"}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            {slices.map((slice, idx) => (
              <div
                key={slice.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer ${
                  hoveredIdx === idx ? "bg-slate-50 ring-1 ring-slate-200" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${slice.bgClass}`} />
                  <span className="font-medium text-slate-700">{slice.label}</span>
                </div>
                <span className="font-bold text-slate-900 tabular-nums">{slice.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 2. Offer Activity Area Graph (7d / 30d / 90d)
// ==========================================

export function OfferActivityAreaChart({ offers }: { offers: OfferItem[] }) {
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const [hoverPoint, setHoverPoint] = useState<number | null>(null);

  const buckets = useMemo(() => {
    const now = Date.now();
    const bucketCount = range === 7 ? 7 : range === 30 ? 6 : 6;
    const stepDays = range === 7 ? 1 : range === 30 ? 5 : 15;
    const msPerDay = 86400000;

    const result: Array<{ label: string; submitted: number; verified: number }> = [];

    for (let i = bucketCount - 1; i >= 0; i--) {
      const endMs = i === 0 ? now + 60000 : now - i * stepDays * msPerDay;
      const startMs = now - (i + 1) * stepDays * msPerDay;
      const endDate = new Date(now - i * stepDays * msPerDay);
      const label = `${endDate.toLocaleString("en-US", { month: "short" })} ${endDate.getDate()}`;

      let submitted = 0;
      let verified = 0;

      for (const offer of offers) {
        const createdMs = new Date(offer.createdAt).getTime();
        if (createdMs >= startMs && createdMs < endMs) {
          submitted += 1;
          if (offer.verificationStatus === "VERIFIED") {
            verified += 1;
          }
        }
      }

      result.push({ label, submitted, verified });
    }

    return result;
  }, [offers, range]);

  const maxVal = Math.max(2, ...buckets.map((b) => Math.max(b.submitted, b.verified)));
  const width = 460;
  const height = 165;
  const padX = 28;
  const padY = 18;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const getCoord = (idx: number, val: number) => {
    const x = padX + (idx / Math.max(1, buckets.length - 1)) * chartW;
    const y = padY + chartH - (val / maxVal) * chartH;
    return { x, y };
  };

  const submittedPoints = buckets.map((b, i) => getCoord(i, b.submitted));
  const verifiedPoints = buckets.map((b, i) => getCoord(i, b.verified));

  const buildPath = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const buildArea = (pts: Array<{ x: number; y: number }>) => {
    if (!pts.length) return "";
    const bottom = padY + chartH;
    return `${buildPath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${bottom} L ${pts[0].x.toFixed(1)} ${bottom} Z`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Offer Activity Timeline</h3>
          <p className="text-xs text-slate-500">Submissions &amp; verified outcomes over time</p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          {([7, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setRange(d)}
              className={`rounded-md px-2.5 py-1 transition ${
                range === d ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400">
          No activity in this window yet. Submit an offer letter to track verification progress.
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible" role="img" aria-label="Offer activity chart">
            <defs>
              <linearGradient id="subAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="verAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((t) => {
              const y = padY + chartH - t * chartH;
              return (
                <g key={t}>
                  <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                  <text x={4} y={y + 3} fontSize="9" fill="#94A3B8">
                    {Math.round(t * maxVal)}
                  </text>
                </g>
              );
            })}

            <path d={buildArea(submittedPoints)} fill="url(#subAreaGrad)" />
            <path d={buildPath(submittedPoints)} fill="none" stroke="#3B82F6" strokeWidth="2.2" />

            <path d={buildArea(verifiedPoints)} fill="url(#verAreaGrad)" />
            <path d={buildPath(verifiedPoints)} fill="none" stroke="#10B981" strokeWidth="2.2" />

            {buckets.map((b, i) => {
              const pSub = submittedPoints[i];
              const pVer = verifiedPoints[i];
              return (
                <g
                  key={`${range}-${i}`}
                  onMouseEnter={() => setHoverPoint(i)}
                  onMouseLeave={() => setHoverPoint(null)}
                  className="cursor-pointer"
                >
                  <rect x={pSub.x - 16} y={padY} width="32" height={chartH} fill="transparent" />
                  <circle cx={pSub.x} cy={pSub.y} r={hoverPoint === i ? 5 : 3.2} fill="#3B82F6" stroke="#fff" strokeWidth="1.5" />
                  <circle cx={pVer.x} cy={pVer.y} r={hoverPoint === i ? 5 : 3.2} fill="#10B981" stroke="#fff" strokeWidth="1.5" />
                  <text x={pSub.x} y={height - 2} textAnchor="middle" fontSize="9" fill="#64748B">
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoverPoint !== null && buckets[hoverPoint] && (
            <div className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700">
              <span className="font-semibold">{buckets[hoverPoint].label}</span>
              <span>
                Submitted: <strong className="text-blue-600">{buckets[hoverPoint].submitted}</strong> · Verified:{" "}
                <strong className="text-emerald-600">{buckets[hoverPoint].verified}</strong>
              </span>
            </div>
          )}

          <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> Submitted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Verified
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. Interactive Offer Verification Workflow Diagram
// ==========================================

export function VerificationWorkflowDiagram({ offer }: { offer: OfferItem | null }) {
  const [selectedStage, setSelectedStage] = useState<number>(0);

  const stages = useMemo(() => {
    const events = offer?.verificationEvents || [];
    const submittedEv = events.find((e) => e.action === "SUBMITTED" || e.action === "DUPLICATE_FLAGGED");
    const dupEv = events.find((e) => e.action === "DUPLICATE_FLAGGED");
    const finalEv = events.find((e) => e.action === "VERIFIED" || e.action === "REJECTED");

    const isVerifiedOrRejected =
      offer?.verificationStatus === "VERIFIED" || offer?.verificationStatus === "REJECTED";
    const isUnderReview = offer?.verificationStatus === "UNDER_REVIEW";

    return [
      {
        title: "Candidate Upload",
        icon: UploadCloud,
        state: offer ? "completed" : "pending",
        timestamp: submittedEv?.createdAt || offer?.createdAt,
        detail: "Candidate uploaded the offer PDF/image into private vault storage with role & compensation metadata.",
      },
      {
        title: "Document Screening",
        icon: FileSearch,
        state: offer ? "completed" : "pending",
        timestamp: offer?.createdAt,
        detail: "System computed a SHA-256 cryptographic hash of the uploaded document buffer.",
      },
      {
        title: "Duplicate Detection",
        icon: CopyCheck,
        state: offer ? "completed" : "pending",
        timestamp: dupEv?.createdAt || offer?.createdAt,
        detail: offer?.duplicateFlag
          ? `Potential duplicate match flagged for HR review (${offer.duplicateReason || "matching fingerprint or metadata"}). A match prompts review and does not automatically prove fraud.`
          : "No conflicting SHA-256 fingerprint or duplicate metadata collisions detected at upload.",
      },
      {
        title: "HR Review",
        icon: Building2,
        state: isVerifiedOrRejected ? "completed" : isUnderReview || offer ? "active" : "pending",
        timestamp: finalEv?.createdAt,
        detail: "Authorized HR representatives from the named company inspect the claim and private document.",
      },
      {
        title: "Verification Result",
        icon: CheckCircle2,
        state: isVerifiedOrRejected ? "completed" : "pending",
        timestamp: finalEv?.createdAt,
        detail:
          offer?.verificationStatus === "VERIFIED"
            ? finalEv?.reason || "Confirmed authentic by company HR and recorded in the audit ledger."
            : offer?.verificationStatus === "REJECTED"
            ? finalEv?.reason || "Marked Rejected by company HR with recorded explanation."
            : "Awaiting final HR verification outcome.",
      },
    ];
  }, [offer]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Offer Verification Workflow</h3>
          <p className="text-xs text-slate-500">Click any stage to inspect verification details and screening notes</p>
        </div>
        {offer?.duplicateFlag && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            <Info className="h-3 w-3" /> Potential Duplicate Flagged for Review
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {stages.map((st, idx) => {
          const Icon = st.icon;
          const isSelected = selectedStage === idx;
          const ringStyle =
            st.state === "completed"
              ? "border-emerald-200 bg-emerald-50/70 text-emerald-700"
              : st.state === "active"
              ? "border-blue-300 bg-blue-50 text-blue-700"
              : "border-slate-200 bg-slate-50 text-slate-500";

          return (
            <button
              key={st.title}
              type="button"
              onClick={() => setSelectedStage(idx)}
              className={`text-left rounded-xl border p-3.5 transition ${ringStyle} ${
                isSelected ? "ring-2 ring-blue-500 shadow-sm" : "hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  {st.state === "completed" ? "Done" : st.state === "active" ? "Active" : "Pending"}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900">{st.title}</p>
              {st.timestamp && (
                <p className="mt-1 text-[10px] text-slate-500">
                  {new Date(st.timestamp).toLocaleDateString()}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1">
        <p className="font-bold text-slate-900">
          Stage {selectedStage + 1}: {stages[selectedStage].title}
        </p>
        <p className="leading-relaxed">{stages[selectedStage].detail}</p>
      </div>
    </div>
  );
}

// ==========================================
// 4. Consent Center Flow Visualization
// ==========================================

export function ConsentFlowDiagram({
  activeCount,
  revokedCount,
}: {
  activeCount: number;
  revokedCount: number;
}) {
  const nodes = [
    { label: "Candidate", desc: "Owns offer records", icon: ShieldCheck },
    { label: "Permission Granted", desc: `${activeCount} active · ${revokedCount} revoked`, icon: Lock },
    { label: "Authorized Org", desc: "Verified lookup only", icon: Building2 },
    { label: "Permitted Data", desc: "Role Only or Full CTC", icon: CheckCircle2 },
  ];

  return (
    <div className="bg-[#0B1120] text-white border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">Consent-Gated Data Flow</h3>
          <p className="text-xs text-slate-400">
            Prospective organizations only access verified offers after explicit candidate consent.
          </p>
        </div>
        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">
          Zero Unauthorized Sharing
        </span>
      </div>

      <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
        {nodes.map((n) => {
          const Icon = n.icon;
          return (
            <div
              key={n.label}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-center space-y-1.5"
            >
              <div className="mx-auto h-8 w-8 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-white">{n.label}</p>
              <p className="text-[11px] text-slate-400">{n.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// 5. Ticket Status Distribution Bar Chart (Demo)
// ==========================================

export function TicketStatusBarChart({ tickets }: { tickets: SupportTicket[] }) {
  const statuses = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for Candidate",
    "Escalated",
    "Resolved",
    "Closed",
  ] as const;

  const counts = statuses.map((s) => ({
    label: s,
    count: tickets.filter((t) => t.status === s).length,
  }));

  const maxCount = Math.max(1, ...counts.map((c) => c.count));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Ticket Status Breakdown</h3>
          <p className="text-xs text-slate-500">Demo tracking across support workflow states</p>
        </div>
        <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
          Demo Preview Data
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {counts.map((item) => {
          const heightPct = Math.round((item.count / maxCount) * 100);
          return (
            <div key={item.label} className="rounded-lg border border-slate-100 bg-slate-50 p-3 flex flex-col justify-between gap-2">
              <div className="h-14 flex items-end">
                <div
                  className="w-full rounded-t bg-blue-600/80 transition-all duration-300"
                  style={{ height: `${Math.max(item.count > 0 ? 22 : 6, heightPct)}%` }}
                  title={`${item.label}: ${item.count}`}
                />
              </div>
              <div>
                <p className="text-base font-extrabold text-slate-900 tabular-nums">{item.count}</p>
                <p className="text-[10px] font-medium text-slate-500 leading-tight">{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// 6. Lightweight 3D-Inspired Visuals
// ==========================================

export function DashboardFloatingOffer3D() {
  return (
    <div className="animate-float-3d relative rounded-xl border border-slate-800 bg-gradient-to-br from-[#0B1120] to-slate-900 p-4 text-white shadow-lg w-full max-w-xs mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <span className="text-[11px] font-semibold text-blue-300">Digital Offer Vault</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
          <CheckCircle2 className="h-3 w-3" /> Shielded
        </span>
      </div>
      <div className="my-3 space-y-2">
        <div className="h-2 w-3/4 rounded-full bg-slate-700" />
        <div className="h-2 w-1/2 rounded-full bg-slate-800" />
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span>SHA-256 Fingerprinted</span>
        <ShieldCheck className="h-5 w-5 text-blue-400 animate-shield-float" />
      </div>
    </div>
  );
}

export function OfferStack3D() {
  return (
    <div className="relative h-24 w-28 mx-auto flex items-center justify-center" aria-hidden="true">
      <div className="absolute h-16 w-20 rounded-xl border border-slate-300 bg-slate-100 -rotate-6 translate-y-1" />
      <div className="absolute h-16 w-20 rounded-xl border border-blue-200 bg-blue-50 rotate-3" />
      <div className="relative h-16 w-20 rounded-xl border border-blue-300 bg-white shadow-md flex items-center justify-center text-blue-600 animate-float-slow">
        <Layers className="h-6 w-6" />
      </div>
    </div>
  );
}

export function UploadDropzoneVisual3D() {
  return (
    <div className="relative h-16 w-16 mx-auto flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md animate-float-slow">
      <UploadCloud className="h-8 w-8" />
    </div>
  );
}

export function DeviceNetworkVisual3D({
  activeCount,
  restrictedCount,
}: {
  activeCount: number;
  restrictedCount: number;
}) {
  return (
    <div className="bg-gradient-to-r from-[#0B1120] to-slate-900 border border-slate-800 rounded-xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="space-y-1.5 max-w-lg">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
          <ShieldCheck className="h-4 w-4 text-blue-400" />
          <span>Device &amp; Session Security Architecture (Demo Preview)</span>
        </div>
        <h3 className="text-base font-bold text-white">Connected Device Topology</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Revoking a session signs out your device. Administrative restrictions hold suspicious sessions until lifted by an authorized Admin.
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="h-12 w-12 rounded-xl border border-slate-700 bg-slate-800/80 flex items-center justify-center text-blue-400 animate-float-slow">
          <Laptop className="h-6 w-6" />
        </div>
        <div className="h-0.5 w-8 bg-gradient-to-r from-blue-500 to-emerald-400" />
        <div className="h-12 w-12 rounded-xl border border-slate-700 bg-slate-800/80 flex items-center justify-center text-emerald-400">
          <Smartphone className="h-5 w-5" />
        </div>
        <div className="pl-2 text-xs">
          <p className="font-bold text-white">{activeCount} Active</p>
          <p className="text-[11px] text-rose-300">{restrictedCount} Restricted</p>
        </div>
      </div>
    </div>
  );
}

export function SupportTicketVisual3D() {
  return (
    <div className="relative h-16 w-16 mx-auto flex items-center justify-center rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 animate-float-slow">
      <LifeBuoy className="h-8 w-8" />
    </div>
  );
}
