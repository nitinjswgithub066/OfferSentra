"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { User, Settings, MonitorSmartphone, LifeBuoy, LogOut, ChevronDown } from "lucide-react";
import { CandidateUser } from "@/lib/candidateTypes";

interface ProfileDropdownProps {
  user: CandidateUser;
  onLogout: () => void;
}

export default function ProfileDropdown({ user, onLogout }: ProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "C";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-2.5 py-1 hover:bg-slate-50 transition"
        aria-expanded={open}
        aria-label="Open account menu"
      >
        <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center">
          {initials}
        </div>
        <span className="hidden md:inline text-xs font-semibold text-slate-700 max-w-[120px] truncate">
          {user.name}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden py-1">
          <div className="border-b border-slate-100 px-4 py-2.5">
            <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
          </div>

          <Link
            href="/candidate/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <User className="h-4 w-4 text-slate-400" />
            <span>My Profile</span>
          </Link>
          <Link
            href="/candidate/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Settings className="h-4 w-4 text-slate-400" />
            <span>Account Settings</span>
          </Link>
          <Link
            href="/candidate/sessions"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <MonitorSmartphone className="h-4 w-4 text-slate-400" />
            <span>Sessions &amp; Devices</span>
          </Link>
          <Link
            href="/candidate/tickets"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LifeBuoy className="h-4 w-4 text-slate-400" />
            <span>Help &amp; Support</span>
          </Link>

          <div className="border-t border-slate-100 mt-1 pt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
