"use client";

import { AlertTriangle, CheckCircle, ExternalLink, Shield } from "lucide-react";
import { OfferItem } from "@/lib/candidateTypes";
import { formatCurrency } from "@/lib/utils";
import StatusBadge from "./StatusBadge";
import SelectField from "./SelectField";

interface OfferCardProps {
  offer: OfferItem;
  onStatusChange: (offerId: string, newStatus: string) => void;
  onViewDocument: (offerId: string) => void;
  onSelectDetail?: (offer: OfferItem) => void;
}

export default function OfferCard({
  offer,
  onStatusChange,
  onViewDocument,
  onSelectDetail,
}: OfferCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 hover:border-slate-300 transition">
      {offer.duplicateFlag && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-lg text-xs">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <span className="font-bold">Potential Duplicate Match Flagged for Review: </span>
            <span>{offer.duplicateReason || "Matching fingerprint or metadata detected."}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-base text-slate-900">{offer.company.name}</h3>
            {offer.company.verifiedStatus === "VERIFIED" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                <CheckCircle className="h-3 w-3" /> Verified Org
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-700">{offer.roleTitle}</p>
          <p className="text-[11px] font-mono text-slate-400">
            ID: #{offer.uniqueOfferId.substring(0, 8)} · Submitted{" "}
            {new Date(offer.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Verification
            </span>
            <StatusBadge status={offer.verificationStatus} />
          </div>

          <div>
            <label
              htmlFor={`emp-status-${offer.id}`}
              className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              Employment
            </label>
            <SelectField
              id={`emp-status-${offer.id}`}
              value={offer.employmentStatus}
              onChange={(e) => onStatusChange(offer.id, e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg pl-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="OFFERED">Offered</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="DECLINED">Declined</option>
              <option value="WITHDRAWN">Withdrawn</option>
              <option value="JOINED">Joined</option>
            </SelectField>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-slate-100 py-3 text-xs">
        <div>
          <span className="text-slate-400 block">Fixed CTC</span>
          <span className="font-bold text-slate-900">{formatCurrency(offer.ctcFixed)}</span>
        </div>
        <div>
          <span className="text-slate-400 block">Variable CTC</span>
          <span className="font-bold text-slate-900">{formatCurrency(offer.ctcVariable)}</span>
        </div>
        <div>
          <span className="text-slate-400 block">Joining Date</span>
          <span className="font-medium text-slate-700">{offer.joiningDate}</span>
        </div>
        <div>
          <span className="text-slate-400 block">Active Consents</span>
          <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
            <Shield className="h-3.5 w-3.5" /> {offer.consents?.length || 0} org(s)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onViewDocument(offer.id)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>View Private Letter</span>
        </button>

        {onSelectDetail && (
          <button
            type="button"
            onClick={() => onSelectDetail(offer)}
            className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
          >
            Inspect Details
          </button>
        )}
      </div>
    </div>
  );
}
