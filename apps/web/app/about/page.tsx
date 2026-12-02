import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Target, Compass, Lock, Users, Building2, ShieldAlert, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about OfferSentra's mission to make recruitment verification more transparent, accountable, and respectful of candidate privacy.",
};

export default function AboutPage() {
  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
            <span>About OfferSentra</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Building Trust and Accountability Into Offer Verification.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            OfferSentra is a recruitment offer verification and market transparency platform created for PromptWars 2026 to help candidates, hiring teams, and placement coordinators verify employment offers without sacrificing candidate privacy.
          </p>
        </header>

        {/* Problem Statement */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-7 sm:p-9 space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">The Problem We Are Solving</h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Recruitment workflows frequently suffer from forged or altered offer letters, duplicate offer submissions across systems, manual back-and-forth verification delays, and unconsented sharing of candidate employment details. At the same time, candidates rarely have visibility into how their records are reviewed or shared.
          </p>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            OfferSentra brings candidates, verified employers, and administrators onto a single structured workflow—pairing document fingerprint screening with explicit consent controls and traceable audit events.
          </p>
        </section>

        {/* Mission & Vision */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-7 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Our Mission</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              To make recruitment verification more transparent, accountable, and respectful of candidate privacy.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-7 space-y-3">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Our Vision</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              A hiring ecosystem where every verified offer can be confirmed with confidence, every verification decision leaves an auditable record, and market benchmarks remain transparent without exposing personal identities.
            </p>
          </div>
        </section>

        {/* Privacy & Transparency Approach */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-7 sm:p-9 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Privacy &amp; Recruitment Transparency Approach
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            In OfferSentra, candidate privacy is enforced in software: private offer documents are never placed on public URLs, prospective HR lookups strictly require active candidate-granted consent per offer, and consent grants can be revoked immediately by the candidate.
          </p>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            For public market intelligence, the Market Transparency view aggregates only verified offers grouped by organization and role title—showing verified volume and min, average, and max compensation with strictly zero candidate PII.
          </p>
        </section>

        {/* Who Can Use OfferSentra */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Who Can Use the Platform</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <Users className="h-6 w-6 text-blue-400" />
              <h3 className="text-base font-bold text-white">Candidates</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload offer letters, monitor verification status, manage employment acceptance updates, and grant or revoke consent per organization.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <Building2 className="h-6 w-6 text-indigo-400" />
              <h3 className="text-base font-bold text-white">HR Teams &amp; Organizations</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Review incoming candidate verification requests, issue official pre-verified offers directly, and query consented candidate records.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <ShieldAlert className="h-6 w-6 text-rose-400" />
              <h3 className="text-base font-bold text-white">Platform Admins &amp; Coordinators</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Verify registered organizations, inspect duplicate alerts, investigate fraud reports, and adjudicate blacklist actions and appeals.
              </p>
            </div>
          </div>
        </section>

        {/* Next Steps */}
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 to-[#0B1120] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-xl font-bold text-white">Want to Learn More or Reach Out?</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Browse common questions or open our dedicated Contact page for direct inquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/faq"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950/70 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition"
            >
              Read FAQ
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
