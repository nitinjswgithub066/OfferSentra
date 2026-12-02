"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { fetchWithAuth } from "@/lib/api";
import { ShieldCheck, LogOut, User as UserIcon, Building2, Menu, X } from "lucide-react";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  orgId?: string | null;
  organization?: { id: string; name: string; domain: string } | null;
}

const AUTH_ROUTES = new Set(["/login", "/signup", "/register"]);

export default function Navbar() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.has(pathname) || pathname.startsWith("/candidate");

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
    if (isAuthRoute) return;
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("offertrust_user");
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {}
      }
    }
    checkUserSession();
    setMobileOpen(false);
  }, [pathname, isAuthRoute, checkUserSession]);

  if (isAuthRoute) {
    return null;
  }

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("offertrust_token");
      localStorage.removeItem("offertrust_user");
    }
    await fetchWithAuth("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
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

  const getPortalLink = () => {
    if (!user) return null;
    if (user.role === "CANDIDATE") {
      return { href: "/candidate/dashboard", label: "Candidate Portal", activePrefix: "/candidate" };
    }
    if (user.role === "HR" || user.role === "ORG_ADMIN") {
      return { href: "/hr/dashboard", label: "HR Queue", activePrefix: "/hr" };
    }
    if (user.role === "PLATFORM_ADMIN") {
      return { href: "/admin/dashboard", label: "Admin Panel", activePrefix: "/admin" };
    }
    return null;
  };

  const portalLink = getPortalLink();

  const publicNavItems = [
    { href: "/", label: "Home", isActive: pathname === "/" },
    { href: "/#how-it-works", label: "How It Works", isActive: false },
    { href: "/#features", label: "Features", isActive: false },
    { href: "/about", label: "About", isActive: pathname === "/about" },
    { href: "/faq", label: "FAQ", isActive: pathname === "/faq" },
    { href: "/contact", label: "Contact", isActive: pathname === "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-700/80 shadow-md shadow-black/25 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo routes to user's personalized home dashboard */}
        <Link href={getHomeLink()} className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-950/50">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">
            Offer<span className="text-blue-400">Sentra</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-5">
              {/* 1. Role Portal link first */}
              {portalLink && (
                <Link
                  href={portalLink.href}
                  className={`text-sm font-medium transition ${
                    pathname.startsWith(portalLink.activePrefix)
                      ? "text-blue-400 font-semibold"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {portalLink.label}
                </Link>
              )}

              <Link
                href="/about"
                className={`text-sm font-medium transition ${
                  pathname === "/about" ? "text-blue-400 font-semibold" : "text-slate-400 hover:text-white"
                }`}
              >
                About
              </Link>

              <Link
                href="/faq"
                className={`text-sm font-medium transition ${
                  pathname === "/faq" ? "text-blue-400 font-semibold" : "text-slate-400 hover:text-white"
                }`}
              >
                FAQ
              </Link>

              <Link
                href="/contact"
                className={`text-sm font-medium transition ${
                  pathname === "/contact" ? "text-blue-400 font-semibold" : "text-slate-400 hover:text-white"
                }`}
              >
                Contact
              </Link>

              {/* 3. User Pill Component */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-700/80 py-1 px-3 rounded-full text-xs font-semibold text-slate-200">
                <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-white">{user.name}</span>

                {user.organization?.name && (
                  <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-slate-400 border-l border-slate-700 pl-2 font-normal">
                    <Building2 className="h-3 w-3 text-slate-500" />
                    {user.organization.name}
                  </span>
                )}

                <span className="bg-blue-500/15 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  {getRoleBadgeLabel(user.role)}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-rose-400 transition p-1.5 rounded-lg hover:bg-slate-800"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              {publicNavItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm font-medium transition ${
                    item.isActive ? "text-blue-400 font-semibold" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 bg-slate-900/70 px-3.5 py-2 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg shadow-sm transition"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-700/80 bg-[#0F172A] px-4 py-4 space-y-3">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <UserIcon className="h-4 w-4 text-blue-400" />
                  <div>
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="text-[11px] text-slate-400">{getRoleBadgeLabel(user.role)}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 px-2.5 py-1.5 rounded-lg bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log out</span>
                </button>
              </div>

              <div className="flex flex-col space-y-1">
                {portalLink && (
                  <Link
                    href={portalLink.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-blue-400 bg-slate-900/60"
                  >
                    {portalLink.label}
                  </Link>
                )}
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
                >
                  About
                </Link>
                <Link
                  href="/faq"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
                >
                  FAQ
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
                >
                  Contact
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col space-y-1">
                {publicNavItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                      item.isActive
                        ? "bg-slate-900 text-blue-400 font-semibold"
                        : "text-slate-300 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center text-sm font-semibold text-slate-200 border border-slate-700 bg-slate-900 py-2.5 rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="text-center text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 py-2.5 rounded-lg"
                >
                  Get Started
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
