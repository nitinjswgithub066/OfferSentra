import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle, ArrowRight } from "lucide-react";
import FaqAccordion from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about OfferSentra offer verification, duplicate document screening, candidate consent control, fraud reporting, and privacy.",
};

export default function FaqPage() {
  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <HelpCircle className="h-3.5 w-3.5 text-blue-400" />
            <span>Help &amp; Documentation</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Detailed answers explaining how OfferSentra screens uploaded offers, enforces candidate consent permissions, protects private documents, and handles fraud reports.
          </p>
        </header>

        <FaqAccordion />

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-base font-bold text-white">Ready to explore the platform?</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Create a Candidate or HR account, or browse public compensation benchmarks.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              href="/transparency"
              className="w-full sm:w-auto inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950/70 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition"
            >
              Market Transparency
            </Link>
            <Link
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
