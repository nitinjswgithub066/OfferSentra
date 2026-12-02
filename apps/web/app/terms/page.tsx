import type { Metadata } from "next";
import Link from "next/link";
import { FileText, AlertCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Draft Terms of Service for OfferSentra outlining acceptable usage, user responsibilities, verification limitations, and fraud reporting.",
};

export default function TermsPage() {
  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <FileText className="h-3.5 w-3.5 text-blue-400" />
            <span>Draft Terms Structure</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Preliminary terms structure governing use of the OfferSentra recruitment verification platform.
          </p>
        </header>

        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <p>
            <strong>Draft Notice — Legal Review Required:</strong> This document is a structural draft prepared for the PromptWars 2026 project prototype and requires formal legal review and approval before public or commercial publication.
          </p>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">1. Acceptable Platform Usage</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Users may use OfferSentra solely for lawful recruitment offer submission, employer verification, consent-gated candidate lookup, fraud reporting, and anonymized market benchmark exploration. Uploading malicious files, falsified records, or attempting unauthorized data access across roles or organizations is strictly prohibited.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">2. User Responsibilities</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Candidates are responsible for uploading accurate offer documents and metadata and managing their consent permissions responsibly. HR representatives and organization administrators are responsible for reviewing verification requests accurately against official company records before marking offers Verified or Rejected.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">3. Verification Limitations</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              OfferSentra provides SHA-256 fingerprint duplicate checks, organization-scoped HR confirmation queues, and audit event logs. OfferSentra does not independently underwrite or issue a binding legal guarantee of employment validity for any external document; verification outcomes reflect decisions made by the confirming organization.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">4. Fraud Reporting &amp; Appeals</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Authenticated users may submit fraud reports supported by descriptions and optional evidence URLs. Reports are reviewed by Platform Administrators who may dismiss claims or issue blacklist actions. Affected subjects may submit appeals for administrative review. Submitting knowingly false or abusive reports may result in account action.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">5. Account Responsibilities</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Users are responsible for safeguarding their login credentials and maintaining accurate organization affiliations. Administrators reserve the authority to reject unverified organization registrations or suspend sanctioned entities following investigation.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-white">6. Platform Limitations (Draft Placeholder)</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              To the extent permitted under applicable law (to be finalized upon legal review), OfferSentra is provided on an &ldquo;as is&rdquo; basis for evaluation and hackathon demonstration purposes without warranties of uninterrupted availability or error-free third-party verification decisions.
            </p>
          </section>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 text-xs text-slate-400">
          <span>Draft v1 · Pending Legal Counsel Review</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="text-blue-400 hover:text-blue-300">
              Privacy Policy
            </Link>
            <Link href="/about" className="text-blue-400 hover:text-blue-300">
              About OfferSentra
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
