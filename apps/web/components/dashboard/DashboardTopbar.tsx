"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen, Search, Upload, Briefcase, LifeBuoy, Bell } from "lucide-react";
import Breadcrumbs from "./Breadcrumbs";
import NotificationMenu from "./NotificationMenu";
import ProfileDropdown from "./ProfileDropdown";
import { useSidebarPreference } from "./SidebarPreferenceContext";
import { CANDIDATE_ROUTE_LABELS } from "@/lib/candidateNav";
import { CandidateUser, OfferItem } from "@/lib/candidateTypes";
import { getCandidateOffers, getDemoNotifications, getDemoTickets } from "@/lib/candidateService";

interface DashboardTopbarProps {
  user: CandidateUser;
  onLogout: () => void;
}

export default function DashboardTopbar({ user, onLogout }: DashboardTopbarProps) {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed, openMobile } = useSidebarPreference();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getCandidateOffers()
      .then(setOffers)
      .catch(() => setOffers([]));
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const tickets = getDemoTickets();
    const notifs = getDemoNotifications();

    const matchedOffers = offers
      .filter(
        (o) =>
          o.company.name.toLowerCase().includes(q) ||
          o.roleTitle.toLowerCase().includes(q) ||
          o.uniqueOfferId.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((o) => ({
        id: `offer-${o.id}`,
        title: `${o.company.name} — ${o.roleTitle}`,
        subtitle: `Offer · ${o.verificationStatus}`,
        href: "/candidate/offers",
        kind: "offer" as const,
      }));

    const matchedTickets = tickets
      .filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.demoReference.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((t) => ({
        id: `tkt-${t.id}`,
        title: `${t.demoReference} — ${t.subject}`,
        subtitle: `Ticket · ${t.status}`,
        href: `/candidate/tickets/${t.id}`,
        kind: "ticket" as const,
      }));

    const matchedNotifs = notifs
      .filter((n) => n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q))
      .slice(0, 2)
      .map((n) => ({
        id: `notif-${n.id}`,
        title: n.title,
        subtitle: `Notification · ${n.type}`,
        href: n.href,
        kind: "notif" as const,
      }));

    return [...matchedOffers, ...matchedTickets, ...matchedNotifs];
  }, [query, offers]);

  const currentLabel =
    CANDIDATE_ROUTE_LABELS[pathname] ||
    (pathname.startsWith("/candidate/tickets/") ? "Ticket Details" : "Candidate Workspace");

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Toggle + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={openMobile}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Open navigation drawer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <div className="min-w-0">
          <Breadcrumbs />
          <p className="sm:hidden text-sm font-bold text-slate-900 truncate">{currentLabel}</p>
        </div>
      </div>

      {/* Center: Global Candidate Search */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search offers, ticket IDs, or alerts..."
            aria-label="Search candidate resources"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
          />
        </div>

        {searchFocused && query.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
            {searchResults.length === 0 ? (
              <div className="px-4 py-4 text-center text-xs text-slate-400">
                No matching offers, tickets, or notifications found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setSearchFocused(false);
                      setQuery("");
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition"
                  >
                    {item.kind === "offer" ? (
                      <Briefcase className="h-4 w-4 text-blue-600 shrink-0" />
                    ) : item.kind === "ticket" ? (
                      <LifeBuoy className="h-4 w-4 text-indigo-600 shrink-0" />
                    ) : (
                      <Bell className="h-4 w-4 text-amber-600 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{item.title}</p>
                      <p className="text-[10px] text-slate-500">{item.subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Quick Action + Notifications + Profile Dropdown */}
      <div className="flex items-center gap-2.5 shrink-0">
        <Link
          href="/candidate/offers/upload"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload Offer</span>
        </Link>

        <NotificationMenu />
        <ProfileDropdown user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
