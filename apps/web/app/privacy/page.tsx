import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldCheck, AlertCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How OfferSentra handles candidate consent, private offer documents, role-based permissions, storage security, and draft retention policies.",
};

export default function PrivacyPage() {
  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <Lock className="h-3.5 w-3.5 text-blue-400" />
            <span>Privacy &amp; Data Handling</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            This page documents the privacy controls, permission gates, and document handling behavior currently implemented in OfferSentra.
          </p>
        </header>

        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <p>
            <strong>Draft Notice (Confirmation Required):</strong> Core technical privacy mechanisms described below reflect active application logic. Formal legal retention timelines, jurisdictional compliance disclosures, and final data controller contact details require confirmation prior to commercial publication.
          </p>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">1. Candidate Consent &amp; Revocation</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Candidates control when prospective organizations can view verified offer records. A candidate can grant consent per offer to a specific organization using defined visibility scopes (Role and Status Only, Full Compensation, or All) and may revoke active consent at any time. Revocation immediately stops that organization from seeing the offer in candidate lookup queries.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">2. Offer Document Handling</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              When an offer letter (PDF, JPG, or PNG up to 5MB) is uploaded, OfferSentra computes a SHA-256 cryptographic hash of the file contents and stores the hash alongside file metadata (file name, MIME type, file size) to support duplicate submission detection.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">3. Access Permissions</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Access to offer records and documents is governed by role-based access control and offer-level ownership middleware. Only the owning candidate, authorized HR/organization administrators of the issuing company, or platform administrators (for governance) can pass document access checks.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">4. Public Data Visibility (Market Transparency)</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              The public Market Transparency endpoint aggregates only verified offers grouped by organization name and role title to compute verified count, minimum, average, and maximum compensation. Candidate names, emails, user IDs, and offer documents are excluded from public responses.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">5. Document Storage</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              In production deployments with Cloudinary configured, offer documents are uploaded as private <code className="text-blue-300">authenticated</code> assets rather than public URLs. Authorized viewing requests generate a signed URL that expires after 1 hour (3,600 seconds). In local development without Cloudinary credentials, files reside in a restricted local private vault served through authenticated API routes.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">
              6. Data Retention &amp; Deletion Policies (Confirmation Required)
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Currently, verification events, audit trails, and uploaded records remain stored in the Neon PostgreSQL database and configured document storage to preserve verification history. Automated account self-deletion workflows, fixed archival time windows, and formal DSR/GDPR/DPDP deletion SLAs are <strong>pending confirmation</strong> before production rollout.
            </p>
          </section>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 text-xs text-slate-400">
          <div className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <span>Need more details on consent flows?</span>
          </div>
          <div className="flex gap-4">
            <Link href="/faq" className="text-blue-400 hover:text-blue-300">
              View FAQ
            </Link>
            <Link href="/terms" className="text-blue-400 hover:text-blue-300">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
