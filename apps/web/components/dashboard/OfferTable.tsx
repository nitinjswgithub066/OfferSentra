"use client";

import { AlertTriangle, ExternalLink, Eye } from "lucide-react";
import { OfferItem } from "@/lib/candidateTypes";
import { formatCurrency } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

interface OfferTableProps {
  offers: OfferItem[];
  compact?: boolean;
  onViewDetail: (offer: OfferItem) => void;
  onViewDocument: (offerId: string) => void;
}

export default function OfferTable({
  offers,
  compact = false,
  onViewDetail,
  onViewDocument,
}: OfferTableProps) {
  const pad = compact ? "py-2.5 px-3" : "py-3.5 px-4";

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <th className={pad}>Organization</th>
              <th className={pad}>Job Title</th>
              <th className={pad}>Fixed / Variable</th>
              <th className={pad}>Joining</th>
              <th className={pad}>Submitted</th>
              <th className={pad}>Verification</th>
              <th className={pad}>Employment</th>
              <th className={`${pad} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {offers.map((offer) => (
              <tr key={offer.id} className="hover:bg-slate-50/70 transition">
                <td className={`${pad} font-bold text-slate-900`}>
                  <div className="flex items-center gap-1.5">
                    <span>{offer.company.name}</span>
                    {offer.duplicateFlag && (
                      <span title={offer.duplicateReason || "Potential duplicate review"}>
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                      </span>
                    )}
                  </div>
                </td>
                <td className={`${pad} font-medium text-slate-700`}>{offer.roleTitle}</td>
                <td className={`${pad} font-mono text-slate-700`}>
                  <div>{formatCurrency(offer.ctcFixed)}</div>
                  {Number(offer.ctcVariable) > 0 && (
                    <div className="text-[10px] text-slate-400">
                      + {formatCurrency(offer.ctcVariable)} var
                    </div>
                  )}
                </td>
                <td className={`${pad} text-slate-600 whitespace-nowrap`}>{offer.joiningDate}</td>
                <td className={`${pad} text-slate-500 whitespace-nowrap`}>
                  {new Date(offer.createdAt).toLocaleDateString()}
                </td>
                <td className={pad}>
                  <StatusBadge status={offer.verificationStatus} />
                </td>
                <td className={pad}>
                  <StatusBadge status={offer.employmentStatus} />
                </td>
                <td className={`${pad} text-right whitespace-nowrap`}>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewDocument(offer.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600"
                      title="Open 1-hour expiring signed URL"
                    >
                      <ExternalLink className="h-3 w-3" /> Doc
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewDetail(offer)}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <Eye className="h-3 w-3" /> Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
