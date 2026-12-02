"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AuthVisualPanel from "@/components/auth/AuthVisualPanel";

export default function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-12 bg-white text-slate-900">
      {/* Left Side: White Auth Form Panel */}
      <div className="md:col-span-7 lg:col-span-6 flex flex-col justify-between px-6 py-6 sm:px-10 lg:px-14 bg-white">
        {/* Top Area: Brand Logo & Subtle Back Button */}
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">
              Offer<span className="text-blue-600">Sentra</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Compact Mobile Trust Banner */}
        <div className="mt-5 md:hidden rounded-xl bg-gradient-to-r from-[#070B14] to-[#0F172A] px-4 py-3 text-white flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold leading-snug">Trust Every Offer. Verify Every Opportunity.</p>
            <p className="text-[11px] text-slate-300 truncate">
              Consent-driven verification &amp; SHA-256 screening
            </p>
          </div>
        </div>

        {/* Form Container */}
        <div className="my-auto py-8 w-full max-w-md mx-auto">{children}</div>

        {/* Minimal Standalone Auth Footer Note */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-slate-400">
          <span>© 2026 OfferSentra</span>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:text-slate-600 transition">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-slate-600 transition">
              Terms
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side: Deep Navy 3D Animated Showcase (~50% width on desktop) */}
      <AuthVisualPanel />
    </div>
  );
}
