"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Lock, Plus, Search } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import TicketCard from "@/components/dashboard/TicketCard";
import EmptyState from "@/components/dashboard/EmptyState";
import SelectField from "@/components/dashboard/SelectField";
import { SupportTicketVisual3D, TicketStatusBarChart } from "@/components/dashboard/CandidateVisuals";
import { SupportTicket, TicketCategory, TicketStatus } from "@/lib/candidateTypes";
import { getDemoTickets } from "@/lib/candidateService";

const CATEGORIES: TicketCategory[] = [
  "Offer Verification Issue",
  "Suspicious Offer",
  "Organization Complaint",
  "HR Communication Issue",
  "Account Issue",
  "Technical Problem",
  "General Support",
];

const STATUSES: TicketStatus[] = [
  "Open",
  "Assigned",
  "In Progress",
  "Waiting for Candidate",
  "Escalated",
  "Resolved",
  "Closed",
];

const PAGE_SIZE = 5;

export default function CandidateTicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"updated" | "created">("updated");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setTickets(getDemoTickets());
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => {
        if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
        if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
        if (
          q &&
          !t.demoReference.toLowerCase().includes(q) &&
          !t.subject.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aTime = new Date(sortBy === "updated" ? a.updatedAt : a.createdAt).getTime();
        const bTime = new Date(sortBy === "updated" ? b.updatedAt : b.createdAt).getTime();
        return bTime - aTime;
      });
  }, [tickets, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Support Tickets"
        description="Submit offer verification issues, report suspicious offers, and track support conversations."
        badge="Demo Mode (Awaiting Ticket API)"
        actions={
          <Link
            href="/candidate/tickets/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Create Ticket</span>
          </Link>
        }
      />

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 flex items-center gap-2.5">
        <Lock className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          <strong>Privacy Guarantee:</strong> A candidate&apos;s suspicious offer or fraud report is never automatically visible to the organization being reported. Reference numbers shown here are clearly labelled demo identifiers until backend ticket storage is connected.
        </span>
      </div>

      <TicketStatusBarChart tickets={tickets} />

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ticket number or subject..."
            aria-label="Search tickets"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <SelectField
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </SelectField>

        <SelectField
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </SelectField>

        <SelectField
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "updated" | "created")}
          aria-label="Sort tickets"
          className="rounded-lg border border-slate-200 bg-slate-50 pl-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="updated">Sort: Last Updated</option>
          <option value="created">Sort: Date Created</option>
        </SelectField>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No matching tickets found"
          description="Create a new support ticket or suspicious offer report to start a tracked thread."
          illustration={<SupportTicketVisual3D />}
          action={
            <Link
              href="/candidate/tickets/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Create Ticket
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {paginated.map((t) => (
            <TicketCard key={t.id} ticket={t} />
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
