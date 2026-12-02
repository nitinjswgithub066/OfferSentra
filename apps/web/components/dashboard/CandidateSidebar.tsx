"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  Briefcase,
  Upload,
  History,
  FolderLock,
  LifeBuoy,
  MessageSquare,
  Bell,
  User,
  MonitorSmartphone,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";
import { CANDIDATE_NAV_GROUPS, SidebarNavItem } from "@/lib/candidateNav";
import { CandidateUser } from "@/lib/candidateTypes";
import { useSidebarPreference } from "./SidebarPreferenceContext";
import { getDemoNotifications, getDemoTickets } from "@/lib/candidateService";
import { useEffect, useState } from "react";

const ICON_MAP: Record<SidebarNavItem["iconName"], typeof LayoutDashboard> = {
  LayoutDashboard,
  Briefcase,
  Upload,
  History,
  ShieldCheck,
  FolderLock,
  LifeBuoy,
  MessageSquare,
  Bell,
  User,
  MonitorSmartphone,
  Settings,
};

interface CandidateSidebarProps {
  user: CandidateUser;
  onLogout: () => void;
}

export default function CandidateSidebar({ user, onLogout }: CandidateSidebarProps) {
  const pathname = usePathname();
  const { collapsed, hydrated, mobileOpen, toggleCollapsed, closeMobile } = useSidebarPreference();

  const [unreadCount, setUnreadCount] = useState(0);
  const [openTicketCount, setOpenTicketCount] = useState(0);

  useEffect(() => {
    const syncCounts = () => {
      setUnreadCount(getDemoNotifications().filter((n) => !n.isRead).length);
      setOpenTicketCount(
        getDemoTickets().filter((t) => !["Resolved", "Closed"].includes(t.status)).length
      );
    };
    syncCounts();
    window.addEventListener("offersentra-demo-store-updated", syncCounts);
    return () => window.removeEventListener("offersentra-demo-store-updated", syncCounts);
  }, [pathname]);

  const isItemActive = (href: string) => {
    if (href === "/candidate/dashboard") return pathname === href;
    if (href === "/candidate/offers") {
      return pathname === "/candidate/offers";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getBadgeValue = (key?: SidebarNavItem["badgeKey"]) => {
    if (key === "unreadNotifications" && unreadCount > 0) return unreadCount;
    if (key === "openTickets" && openTicketCount > 0) return openTicketCount;
    return null;
  };

  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "C";

  const renderSidebarInner = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;

    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#0B1120] text-slate-200 border-r border-slate-800/90 select-none">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-slate-800/80 px-3.5 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/candidate/dashboard"
            onClick={closeMobile}
            className="flex items-center gap-2.5 min-w-0"
            title="OfferSentra Candidate Portal"
          >
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-lg tracking-tight text-white truncate">
                Offer<span className="text-blue-400">Sentra</span>
              </span>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={closeMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Close navigation drawer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={toggleCollapsed}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand control when collapsed */}
        {!isMobileDrawer && isCollapsed && (
          <div className="flex justify-center border-b border-slate-800/70 py-2">
            <button
              type="button"
              onClick={toggleCollapsed}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav aria-label="Candidate sidebar navigation" className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-4 space-y-6">
          {CANDIDATE_NAV_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              {!isCollapsed ? (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {group.heading}
                </p>
              ) : (
                <div className="mx-3 my-2 border-t border-slate-800/80" aria-hidden="true" />
              )}

              {group.items.map((item) => {
                const Icon = ICON_MAP[item.iconName];
                const active = isItemActive(item.href);
                const badge = getBadgeValue(item.badgeKey);

                return (
                  <div key={item.id} className="relative group">
                    <Link
                      href={item.href}
                      onClick={closeMobile}
                      title={isCollapsed ? item.label : undefined}
                      aria-label={item.label}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition ${
                        isCollapsed ? "justify-center px-2" : ""
                      } ${
                        active
                          ? "bg-blue-600/20 text-white border border-blue-500/40 font-semibold"
                          : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 border border-transparent"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-blue-400" : "text-slate-400 group-hover:text-slate-200"
                        }`}
                      />
                      {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!isCollapsed && badge !== null && (
                        <span className="rounded-full bg-blue-600/25 border border-blue-500/40 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">
                          {badge}
                        </span>
                      )}
                      {isCollapsed && badge !== null && (
                        <span className="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-blue-400" />
                      )}
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom User Profile Card */}
        <div className="border-t border-slate-800/80 p-3">
          <div
            className={`flex items-center gap-2.5 rounded-xl bg-slate-900/90 border border-slate-800 p-2 ${
              isCollapsed ? "justify-center" : "justify-between"
            }`}
          >
            <Link
              href="/candidate/profile"
              onClick={closeMobile}
              title={isCollapsed ? `${user.name} (${user.email})` : undefined}
              className="flex items-center gap-2.5 min-w-0"
            >
              <div className="h-8 w-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {isCollapsed ? <User className="h-4 w-4" aria-hidden="true" /> : initials}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
              )}
            </Link>

            {!isCollapsed && (
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition shrink-0"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 self-start sticky top-0 h-screen overflow-hidden ${
          hydrated ? "transition-[width] duration-200" : ""
        } ${collapsed ? "w-[72px]" : "w-64"}`}
      >
        {renderSidebarInner(false)}
      </aside>

      {/* Mobile Drawer & Backdrop */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={closeMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarInner(true)}
          </aside>
        </div>
      )}
    </>
  );
}
