"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Check, CheckCheck } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import { CandidateNotification, NotificationType } from "@/lib/candidateTypes";
import { getDemoNotifications, saveDemoNotifications } from "@/lib/candidateService";

const NOTIFICATION_TYPES: NotificationType[] = [
  "Offer Verification",
  "Consent Request",
  "Consent Change",
  "Ticket Reply",
  "Ticket Status",
  "Security Alert",
  "Session Activity",
];

export default function CandidateNotificationsPage() {
  const [items, setItems] = useState<CandidateNotification[]>([]);
  const [typeFilter, setTypeFilter] = useState("ALL");

  useEffect(() => {
    setItems(getDemoNotifications());
  }, []);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const filtered = useMemo(() => {
    if (typeFilter === "ALL") return items;
    return items.filter((n) => n.type === typeFilter);
  }, [items, typeFilter]);

  const markAsRead = (id: string) => {
    const next = items.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    setItems(next);
    saveDemoNotifications(next);
  };

  const markAllRead = () => {
    const next = items.map((n) => ({ ...n, isRead: true }));
    setItems(next);
    saveDemoNotifications(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Track offer verification alerts, consent changes, support ticket replies, and security notices."
        badge="Demo Feed (Awaiting Notifications API)"
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              <CheckCheck className="h-4 w-4 text-blue-600" />
              <span>Mark All as Read ({unreadCount})</span>
            </button>
          )
        }
      />

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTypeFilter("ALL")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              typeFilter === "ALL"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({items.length})
          </button>
          {NOTIFICATION_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === type
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this category"
          description="Verification updates, consent events, and support replies will appear here."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                !n.isRead
                  ? "bg-blue-50/40 border-blue-200"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.isRead && (
                    <span className="h-2 w-2 rounded-full bg-blue-600" aria-label="Unread" />
                  )}
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    {n.type}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    · {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                <p className="text-xs text-slate-600">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(n.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark Read
                  </button>
                )}
                <Link
                  href={n.href}
                  onClick={() => markAsRead(n.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
