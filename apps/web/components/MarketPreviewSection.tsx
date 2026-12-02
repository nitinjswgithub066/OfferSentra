"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { ArrowRight, BarChart3, Building2, Eye, ShieldCheck } from "lucide-react";

interface AggregateItem {
  company: string;
  role: string;
  verifiedOfferCount: number;
  minCompensation: number;
  maxCompensation: number;
  avgCompensation: number;
}

export default function MarketPreviewSection() {
  const [aggregates, setAggregates] = useState<AggregateItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchWithAuth("/api/dashboard/transparency")
      .then((res) => (res.ok ? res.json() : { aggregates: [] }))
      .then((data) => {
        if (Array.isArray(data.aggregates)) {
          setAggregates(data.aggregates);
        }
      })
      .catch(() => {
        setAggregates([]);
      })
      .finally(() => {
        setLoaded(true);
      });
  }, []);

  const totalVerifiedOffers = aggregates.reduce((acc, row) => acc + row.verifiedOfferCount, 0);
  const topRoles = aggregates.slice(0, 3);

  return (
    <section id="market-insights" className="py-16 sm:py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/90 to-[#090E1A] p-8 sm:p-10">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Overview */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                <Eye className="h-3.5 w-3.5" />
                <span>Zero-PII Market Transparency</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Explore Recruitment Market Insights.
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                OfferSentra aggregates compensation ranges strictly from offers verified by authorized employer organizations. Candidate identities, uploaded files, and private records are never exposed in public benchmarks.
              </p>

              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>Calculated strictly from verified offer records</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>Grouped by organization and role title with min, average, and max compensation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>Side-by-side role comparisons without exposing personally identifiable data</span>
                </li>
              </ul>

              <div className="pt-2">
                <Link
                  href="/transparency"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition"
                >
                  <span>Open Market Transparency</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Live Backend Data Card */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <p className="text-xs font-semibold text-white">Live Registry Snapshot</p>
                    <p className="text-[11px] text-slate-400">Source: /api/dashboard/transparency</p>
                  </div>
                  {loaded && aggregates.length > 0 && (
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      {totalVerifiedOffers} Verified Offers
                    </span>
                  )}
                </div>

                {!loaded ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Checking verified market aggregates...
                  </div>
                ) : topRoles.length > 0 ? (
                  <div className="space-y-3">
                    {topRoles.map((row, index) => (
                      <div
                        key={`${row.company}-${row.role}-${index}`}
                        className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-semibold text-white">{row.role}</p>
                          <p className="text-[11px] text-slate-400">
                            {row.company} · {row.verifiedOfferCount} verified
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-xs font-mono font-semibold text-blue-300">
                            Avg {formatCurrency(row.avgCompensation)}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400">
                            Range: {formatCurrency(row.minCompensation)} – {formatCurrency(row.maxCompensation)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 py-4">
                    <p className="text-xs font-medium text-slate-300">
                      No verified offers have been aggregated in this registry yet.
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Once organizations verify candidate offers or issue direct offers, verified role volume and min / average / max compensation benchmarks appear here automatically from live database records.
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px]">
                      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-slate-400">
                        <span className="block text-[10px] text-slate-500">Metric 1</span>
                        Verified Volume
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-slate-400">
                        <span className="block text-[10px] text-slate-500">Metric 2</span>
                        Role Benchmarks
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-slate-400">
                        <span className="block text-[10px] text-slate-500">Metric 3</span>
                        Zero Candidate PII
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
