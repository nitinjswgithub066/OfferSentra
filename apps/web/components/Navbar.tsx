"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { fetchWithAuth } from "@/lib/api";
import { ShieldCheck, LogOut, User as UserIcon, Building2 } from "lucide-react";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  orgId?: string | null;
  organization?: { id: string; name: string; domain: string } | null;
}

export default function Navbar() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const pathname = usePathname();

  const checkUserSession = useCallback(() => {
    fetchWithAuth("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          if (typeof window !== "undefined") {
            localStorage.setItem("offertrust_user", JSON.stringify(data.user));
          }
        } else {
          if (typeof window !== "undefined" && !localStorage.getItem("offertrust_token")) {
            setUser(null);
          }
        }
      })
      .catch(() => {
        if (typeof window !== "undefined" && !localStorage.getItem("offertrust_token")) {
          setUser(null);
        }
      });
  }, []);

  useEffect(() => {
    // Immediately hydrate from localStorage for zero-flicker UI
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("offertrust_user");
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {}
      }
    }
    checkUserSession();
  }, [pathname, checkUserSession]);

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("offertrust_token");
      localStorage.removeItem("offertrust_user");
    }
    await fetchWithAuth("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  };

  const getRoleBadgeLabel = (role: string) => {
    switch (role) {
      case "CANDIDATE":
        return "Candidate";
      case "HR":
        return "Company HR";
      case "ORG_ADMIN":
        return "Org Admin";
      case "PLATFORM_ADMIN":
        return "Platform Admin";
      default:
        return role;
    }
  };

  const getHomeLink = () => {
    if (!user) return "/";
    if (user.role === "CANDIDATE") return "/candidate/dashboard";
    if (user.role === "HR" || user.role === "ORG_ADMIN") return "/hr/dashboard";
    if (user.role === "PLATFORM_ADMIN") return "/admin/dashboard";
    return "/";
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo routes to user's personalized home dashboard */}
        <Link href={getHomeLink()} className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900">
            Offer<span className="text-indigo-600">Sentra</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-6">
              {/* 1. Portal link shown first */}
              {user.role === "CANDIDATE" && (
                <Link
                  href="/candidate/dashboard"
                  className={`text-sm font-medium transition ${
                    pathname.startsWith("/candidate")
                      ? "text-indigo-600 font-semibold"
                      : "text-slate-700 hover:text-indigo-600"
                  }`}
                >
                  Candidate Portal
                </Link>
              )}

              {(user.role === "HR" || user.role === "ORG_ADMIN") && (
                <Link
                  href="/hr/dashboard"
                  className={`text-sm font-medium transition ${
                    pathname.startsWith("/hr")
                      ? "text-indigo-600 font-semibold"
                      : "text-slate-700 hover:text-indigo-600"
                  }`}
                >
                  HR Queue
                </Link>
              )}

              {user.role === "PLATFORM_ADMIN" && (
                <Link
                  href="/admin/dashboard"
                  className={`text-sm font-medium transition ${
                    pathname.startsWith("/admin")
                      ? "text-indigo-600 font-semibold"
                      : "text-slate-700 hover:text-indigo-600"
                  }`}
                >
                  Admin Panel
                </Link>
              )}

              {/* 2. Market Transparency shown after portal */}
              <Link
                href="/transparency"
                className={`text-sm font-medium transition ${
                  pathname === "/transparency"
                    ? "text-indigo-600 font-semibold"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                Market Transparency
              </Link>

              {/* 3. User Pill Component */}
              <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 py-1 px-3 rounded-full text-xs font-semibold text-slate-800">
                <UserIcon className="h-3.5 w-3.5 text-slate-500" />
                <span className="font-medium text-slate-900">{user.name}</span>

                {user.organization?.name && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-600 border-l border-slate-300 pl-2 font-normal">
                    <Building2 className="h-3 w-3 text-slate-400" />
                    {user.organization.name}
                  </span>
                )}

                <span className="bg-indigo-100 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {getRoleBadgeLabel(user.role)}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="text-slate-500 hover:text-rose-600 transition p-1.5 rounded-lg hover:bg-slate-100"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Link
                href="/transparency"
                className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
              >
                Market Transparency
              </Link>
              <Link
                href="/login"
                className="text-sm font-semibold text-slate-700 hover:text-indigo-600 px-3 py-1.5"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg shadow-sm transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
