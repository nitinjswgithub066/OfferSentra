"use client";

import { useState } from "react";
import { ShieldCheck, FileSearch, Building2, Lock, CheckCircle2, FileText } from "lucide-react";

const STAGES = [
  {
    id: "submit",
    label: "1. Submit Offer",
    badge: "Private Vault",
    title: "Candidate Document Intake",
    detail: "PDF, JPG, or PNG uploaded directly to authenticated private storage with metadata.",
    icon: FileText,
    accent: "text-blue-400 bg-blue-500/10 border-blue-500/30",
  },
  {
    id: "screen",
    label: "2. Screening",
    badge: "SHA-256 Match",
    title: "Duplicate & Fingerprint Check",
    detail: "Cryptographic SHA-256 file hash and metadata check flag potential duplicate submissions.",
    icon: FileSearch,
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
  },
  {
    id: "verify",
    label: "3. HR Review",
    badge: "Org Authorized",
    title: "Employer Verification Decision",
    detail: "Verified company HR teams review queued claims or issue pre-verified direct offers.",
    icon: Building2,
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  },
  {
    id: "consent",
    label: "4. Consent Gate",
    badge: "Revocable Scope",
    title: "Granular Candidate Control",
    detail: "Candidates grant or revoke Role-Only, Compensation, or Full visibility per organization.",
    icon: Lock,
    accent: "text-sky-400 bg-sky-500/10 border-sky-500/30",
  },
];

export default function Hero3DShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STAGES[activeIndex];
  const ActiveIcon = current.icon;

  return (
    <div className="relative mx-auto w-full max-w-lg py-4">
      {/* Subtle Ambient Navy Backdrop (no excessive glow) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-3xl bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent blur-2xl"
      />

      {/* 3D Perspective Container */}
      <div className="relative animate-float-3d rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/95 to-[#0B1120] p-6 shadow-2xl">
        {/* Top Card Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/15 border border-blue-500/30 text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">OfferSentra Verification Pipeline</p>
              <p className="text-[11px] text-slate-400">Interactive Workflow Architecture</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            Audit Logged
          </span>
        </div>

        {/* 3D Isometric Layered Document Surface */}
        <div className="relative my-5 overflow-hidden rounded-xl border border-slate-800 bg-[#070B14] p-5">
          {/* Subtle animated scanner line */}
          <div
            aria-hidden="true"
            className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${current.accent}`}
              >
                <ActiveIcon className="h-3.5 w-3.5" />
                {current.badge}
              </span>
              <h3 className="text-base font-bold text-white">{current.title}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{current.detail}</p>
            </div>

            {/* Layered 3D SVG Shield Emblem */}
            <div className="hidden sm:flex shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-3 shadow-inner">
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M32 6L52 14V30C52 43.2 43.4 54.4 32 58C20.6 54.4 12 43.2 12 30V14L32 6Z"
                  fill="url(#shieldGrad)"
                  stroke="#3B82F6"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                />
                <path
                  d="M23 32L29 38L41 26"
                  stroke="#60A5FA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="shieldGrad" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1E293B" />
                    <stop offset="1" stopColor="#0F172A" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Pipeline Integrity Bar */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
            <div className="rounded-lg bg-slate-900/80 px-2.5 py-1.5 border border-slate-800/80">
              <span className="block text-[10px] text-slate-500">File Hash</span>
              <span className="font-mono text-slate-200">SHA-256</span>
            </div>
            <div className="rounded-lg bg-slate-900/80 px-2.5 py-1.5 border border-slate-800/80">
              <span className="block text-[10px] text-slate-500">Access URL</span>
              <span className="font-mono text-slate-200">1h Signed</span>
            </div>
            <div className="rounded-lg bg-slate-900/80 px-2.5 py-1.5 border border-slate-800/80">
              <span className="block text-[10px] text-slate-500">Visibility</span>
              <span className="font-mono text-slate-200">Consent Gate</span>
            </div>
          </div>
        </div>

        {/* Interactive Stage Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Verification workflow stages">
          {STAGES.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition ${
                  isSelected
                    ? "border-blue-500/70 bg-blue-600/15 text-white"
                    : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
