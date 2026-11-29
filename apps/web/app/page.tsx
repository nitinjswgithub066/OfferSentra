import Link from "next/link";
import { ShieldCheck, Lock, Eye, AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-16 py-6">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-700 px-3.5 py-1.5 rounded-full text-xs font-semibold">
          <ShieldCheck className="h-4 w-4" />
          <span>PromptWars 2026 · Recruitment Verification Platform</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Verify recruitment offers with <span className="text-indigo-600">candidate consent</span> & zero fraud.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          OfferSentra allows candidates to upload and prove their offers, empowers HR to verify authenticity without data leaks, and detects duplicates and fake letters through tamper-evident audit trails.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/signup"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-lg shadow-sm transition"
          >
            <span>Create Free Account</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/transparency"
            className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-medium px-6 py-3 rounded-lg shadow-sm transition"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            <span>View Market Transparency</span>
          </Link>
        </div>
      </section>

      {/* 3 Core Pillars */}
      <section className="grid md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">1. Offer Authenticity</h2>
          <p className="text-sm text-slate-600">
            Real verification backed by authorized company HR confirmation and SHA-256 fingerprint matching to flag suspicious or duplicate offers before issuance.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">2. Candidate Privacy</h2>
          <p className="text-sm text-slate-600">
            Granular per-offer consent gates. Recruiters can only query your verified offers if you actively granted permission, with strict role-only or compensation scope options.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="h-10 w-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">3. Fraud Accountability</h2>
          <p className="text-sm text-slate-600">
            Evidence-backed reporting queue with administrator investigations and blacklist appeals. Immutable append-only audit events for every decision.
          </p>
        </div>
      </section>

      {/* Role Selection Navigation Cards */}
      <section className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-bold">Choose your path to get started</h2>
          <p className="text-sm text-slate-300">
            Whether you are a job seeker holding an offer, a recruiter verifying claims, or an administrator.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 pt-4">
            <Link
              href="/signup?role=CANDIDATE"
              className="bg-slate-800 hover:bg-slate-700 p-4 rounded-xl border border-slate-700 text-center transition flex flex-col items-center justify-center gap-2"
            >
              <span className="font-semibold text-white">Candidates</span>
              <span className="text-xs text-slate-400">Upload & manage offers</span>
            </Link>

            <Link
              href="/signup?role=HR"
              className="bg-slate-800 hover:bg-slate-700 p-4 rounded-xl border border-slate-700 text-center transition flex flex-col items-center justify-center gap-2"
            >
              <span className="font-semibold text-white">HR & Companies</span>
              <span className="text-xs text-slate-400">Verify & query offers</span>
            </Link>

            <Link
              href="/login"
              className="bg-slate-800 hover:bg-slate-700 p-4 rounded-xl border border-slate-700 text-center transition flex flex-col items-center justify-center gap-2"
            >
              <span className="font-semibold text-white">Admin & Coordinators</span>
              <span className="text-xs text-slate-400">Review fraud & reports</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
