"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Lock, ShieldCheck, Upload } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import LoadingState from "@/components/dashboard/LoadingState";
import ErrorState from "@/components/dashboard/ErrorState";
import EmptyState from "@/components/dashboard/EmptyState";
import { OfferItem } from "@/lib/candidateTypes";
import {
  getCandidateOfferDetail,
  getCandidateOffers,
  getOfferSignedDocumentUrl,
} from "@/lib/candidateService";

export default function DocumentVaultPage() {
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const loadVault = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getCandidateOffers();
      const detailed = await Promise.all(
        list.map((o) => getCandidateOfferDetail(o.id).catch(() => o))
      );
      setOffers(detailed.filter((d): d is OfferItem => Boolean(d)));
    } catch (err: any) {
      setError(err.message || "Unable to load Document Vault.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVault();
  }, []);

  const handleOpenSigned = async (offerId: string) => {
    setDocError(null);
    try {
      const data = await getOfferSignedDocumentUrl(offerId);
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err: any) {
      setDocError(err.message || "Failed to generate time-limited signed URL.");
    }
  };

  const docOffers = offers.filter((o) => Boolean(o.document));

  if (loading) return <LoadingState label="Loading private document vault..." />;
  if (error) return <ErrorState message={error} onRetry={loadVault} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document Vault"
        description="Private offer letter repository. Public sharing is disabled; access uses authorization checks and 1-hour expiring URLs."
        actions={
          <Link
            href="/candidate/offers/upload"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
          >
            <Upload className="h-4 w-4" /> Upload Document
          </Link>
        }
      />

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 flex items-center gap-2.5">
        <Lock className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          Files are stored in private vault storage and never exposed as permanent public URLs. Only you, authorized issuing company HR, or Platform Admins can request an expiring view link.
        </span>
      </div>

      {docError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          <span>{docError}</span>
          <button
            type="button"
            onClick={() => setDocError(null)}
            className="text-rose-600 hover:text-rose-800 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {docOffers.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Your Document Vault is empty"
          description="Uploaded offer letters appear here once attached to an offer record."
          action={
            <Link
              href="/candidate/offers/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Upload className="h-3.5 w-3.5" /> Upload First Document
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Document Name</th>
                  <th className="py-3.5 px-4">Related Offer</th>
                  <th className="py-3.5 px-4">Upload Date</th>
                  <th className="py-3.5 px-4">File Type &amp; Size</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Authorized Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docOffers.map((offer) => {
                  const doc = offer.document!;
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                          <span>{doc.fileName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <span className="font-semibold">{offer.company.name}</span> — {offer.roleTitle}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {doc.mimeType} · {Math.max(1, Math.round(doc.fileSize / 1024))} KB
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={offer.verificationStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenSigned(offer.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-white transition"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Open 1h Signed View</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
