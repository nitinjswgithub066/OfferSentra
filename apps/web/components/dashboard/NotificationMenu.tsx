"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { CandidateNotification } from "@/lib/candidateTypes";
import { getDemoNotifications, saveDemoNotifications } from "@/lib/candidateService";

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<CandidateNotification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncNotifications = () => setNotifications(getDemoNotifications());
    syncNotifications();
    window.addEventListener("offersentra-demo-store-updated", syncNotifications);
    return () => window.removeEventListener("offersentra-demo-store-updated", syncNotifications);
  }, []);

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

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    setNotifications(updated);
    saveDemoNotifications(updated);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setNotifications(getDemoNotifications());
          setOpen((prev) => !prev);
        }}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
        aria-label="Open notifications"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-slate-900">Notifications</p>
              <p className="text-[10px] text-slate-400">Demo feed preview</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {notifications.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                href={n.href}
                onClick={() => {
                  const updated = notifications.map((item) =>
                    item.id === n.id ? { ...item, isRead: true } : item
                  );
                  setNotifications(updated);
                  saveDemoNotifications(updated);
                  setOpen(false);
                }}
                className={`block px-4 py-3 hover:bg-slate-50 transition ${
                  !n.isRead ? "bg-blue-50/40" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold text-blue-600 uppercase">
                    {n.type}
                  </span>
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                </div>
                <p className="mt-0.5 text-xs font-semibold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">{n.message}</p>
              </Link>
            ))}
          </div>

          <Link
            href="/candidate/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 bg-slate-50 py-2.5 text-center text-xs font-semibold text-blue-600 hover:bg-slate-100 transition"
          >
            View All Notifications
          </Link>
        </div>
      )}
    </div>
  );
}
