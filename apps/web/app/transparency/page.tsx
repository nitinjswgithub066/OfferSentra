"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Eye, TrendingUp, Building2, ShieldCheck } from "lucide-react";

interface AggregateItem {
  company: string;
  role: string;
  verifiedOfferCount: number;
  minCompensation: number;
  maxCompensation: number;
  avgCompensation: number;
}

export default function TransparencyPage() {
  const [aggregates, setAggregates] = useState<AggregateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWithAuth("/api/dashboard/transparency")
      .then((res) => res.json())
      .then((data) => {
        setAggregates(data.aggregates || []);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
          <Eye className="h-3.5 w-3.5" />
          <span>Market Intelligence with Zero PII</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Verified Compensation Transparency
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Aggregated verified offers across the technology and corporate recruiting ecosystem. All figures are calculated strictly from offers confirmed authentic by authorized employer records. Candidate privacy is guaranteed: no individual identities or private offers are exposed.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-sm text-slate-400">Loading market aggregates...</div>
      ) : aggregates.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <TrendingUp className="h-10 w-10 text-slate-300 mx-auto" />
          <h2 className="text-base font-semibold text-slate-800">No verified offers in registry yet</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            As candidate offers are uploaded and verified by company HR departments, benchmark analytics will populate automatically.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Organization</th>
                  <th className="py-3.5 px-4">Role Title</th>
                  <th className="py-3.5 px-4 text-center">Verified Volume</th>
                  <th className="py-3.5 px-4 text-right">Min Compensation</th>
                  <th className="py-3.5 px-4 text-right">Median / Avg</th>
                  <th className="py-3.5 px-4 text-right">Max Compensation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {aggregates.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      <span>{row.company}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{row.role}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full text-[11px]">
                        <ShieldCheck className="h-3 w-3" />
                        {row.verifiedOfferCount} verified
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                      {formatCurrency(row.minCompensation)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-indigo-700 font-bold">
                      {formatCurrency(row.avgCompensation)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-900 font-bold">
                      {formatCurrency(row.maxCompensation)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
