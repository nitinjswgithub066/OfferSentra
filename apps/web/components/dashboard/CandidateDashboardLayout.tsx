"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { SidebarPreferenceProvider } from "./SidebarPreferenceContext";
import CandidateSidebar from "./CandidateSidebar";
import DashboardTopbar from "./DashboardTopbar";
import { CandidateUser } from "@/lib/candidateTypes";
import { getCandidateMe, logoutCandidate } from "@/lib/candidateService";

export default function CandidateDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<CandidateUser | null>(null);
  const [authState, setAuthState] = useState<"checking" | "authorized" | "wrong-role">("checking");

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const me = await getCandidateMe();
        if (!active) return;

        if (!me) {
          router.replace("/login");
          return;
        }

        if (me.role !== "CANDIDATE") {
          setUser(me);
          setAuthState("wrong-role");
          return;
        }

        setUser(me);
        setAuthState("authorized");
      } catch {
        if (active) router.replace("/login");
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await logoutCandidate();
    window.location.href = "/login";
  };

  if (authState === "checking") {
    return (
      <div
        className="min-h-screen bg-slate-50 flex items-center justify-center p-6"
        role="status"
        aria-live="polite"
      >
        <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
          <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600 shrink-0" />
            <span>Verifying candidate workspace session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (authState === "wrong-role" && user) {
    const portalHref =
      user.role === "PLATFORM_ADMIN" ? "/admin/dashboard" : "/hr/dashboard";
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Candidate Access Required</h1>
          <p className="text-sm text-slate-600">
            Your account (<span className="font-semibold">{user.role}</span>) is not authorized for the Candidate Portal.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={portalHref}
              className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition"
            >
              Go to Your Portal
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <SidebarPreferenceProvider>
      <div className="min-h-screen w-full flex bg-slate-50 text-slate-900">
        <CandidateSidebar user={user} onLogout={handleLogout} />

        <div className="flex-1 min-w-0 flex flex-col">
          <DashboardTopbar user={user} onLogout={handleLogout} />
          <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="max-w-7xl mx-auto w-full space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </SidebarPreferenceProvider>
  );
}
