"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import TicketConversation from "@/components/dashboard/TicketConversation";
import TicketReplyComposer from "@/components/dashboard/TicketReplyComposer";
import ActivityTimeline, { TimelineEntry } from "@/components/dashboard/ActivityTimeline";
import EmptyState from "@/components/dashboard/EmptyState";
import { SupportTicket } from "@/lib/candidateTypes";
import { getDemoTickets, saveDemoTickets } from "@/lib/candidateService";

export default function CandidateTicketDetailPage() {
  const params = useParams();
  const ticketId = Array.isArray(params?.ticketId) ? params.ticketId[0] : params?.ticketId;

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const list = getDemoTickets();
    setTicket(list.find((t) => t.id === ticketId) || null);
    setLoaded(true);
  }, [ticketId]);

  const updateTicketState = (updatedTicket: SupportTicket) => {
    const list = getDemoTickets().map((t) =>
      t.id === updatedTicket.id ? updatedTicket : t
    );
    saveDemoTickets(list);
    setTicket(updatedTicket);
  };

  const handleSendReply = (body: string, attachmentName?: string) => {
    if (!ticket) return;
    const now = new Date().toISOString();
    const updated: SupportTicket = {
      ...ticket,
      updatedAt: now,
      status: ticket.status === "Waiting for Candidate" ? "In Progress" : ticket.status,
      messages: [
        ...ticket.messages,
        {
          id: `msg-${Date.now()}`,
          senderName: "Candidate (You)",
          senderRole: "CANDIDATE",
          body,
          attachmentName,
          createdAt: now,
        },
      ],
      activities: [
        ...ticket.activities,
        {
          id: `act-${Date.now()}`,
          label: "Candidate added reply",
          timestamp: now,
          actor: "Candidate",
        },
      ],
    };
    updateTicketState(updated);
  };

  const handleStatusAction = (nextStatus: "Resolved" | "Open") => {
    if (!ticket) return;
    const now = new Date().toISOString();
    const updated: SupportTicket = {
      ...ticket,
      status: nextStatus,
      updatedAt: now,
      activities: [
        ...ticket.activities,
        {
          id: `act-${Date.now()}`,
          label: nextStatus === "Open" ? "Ticket reopened by candidate" : "Ticket marked resolved",
          timestamp: now,
          actor: "Candidate",
        },
      ],
    };
    updateTicketState(updated);
  };

  if (!loaded) return null;

  if (!ticket) {
    return (
      <EmptyState
        title="Ticket not found"
        description="The requested support ticket does not exist or is outside your candidate workspace."
        action={
          <Link
            href="/candidate/tickets"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Back to Tickets
          </Link>
        }
      />
    );
  }

  const isClosed = ticket.status === "Resolved" || ticket.status === "Closed";

  const activityItems: TimelineEntry[] = ticket.activities.map((a) => ({
    id: a.id,
    title: a.label,
    description: `Recorded in demo ticket lifecycle`,
    timestamp: a.timestamp,
    actor: a.actor,
    actionType: ticket.status === "Resolved" ? "VERIFIED" : "SUBMITTED",
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${ticket.demoReference} — ${ticket.subject}`}
        description={`Category: ${ticket.category} · Assigned: ${ticket.assignedTeam}`}
        badge="Demo Conversation"
        actions={
          <>
            <Link
              href="/candidate/tickets"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>
            {isClosed ? (
              <button
                type="button"
                onClick={() => handleStatusAction("Open")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reopen Ticket
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStatusAction("Resolved")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Mark Resolved
              </button>
            )}
          </>
        }
      />

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 flex items-center gap-2">
        <Lock className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          Only you and authorized platform reviewers can view this thread. Reported organizations cannot automatically see candidate fraud complaints.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Conversation & Reply Composer */}
        <div className="lg:col-span-8 space-y-5">
          <TicketConversation messages={ticket.messages} />
          <TicketReplyComposer disabled={isClosed} onSendReply={handleSendReply} />
        </div>

        {/* Metadata & Ticket Progress Timeline */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Ticket Information</span>
              <StatusBadge status={ticket.status} />
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Reference</span>
                <span className="font-mono font-semibold text-slate-800">{ticket.demoReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Priority</span>
                <span className="font-semibold text-slate-800">{ticket.priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Created</span>
                <span className="text-slate-700">{new Date(ticket.createdAt).toLocaleDateString()}</span>
              </div>
              {ticket.relatedOfferLabel && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Offer</span>
                  <span className="text-right font-medium text-slate-800">
                    {ticket.relatedOfferLabel}
                  </span>
                </div>
              )}
              {ticket.relatedOrgName && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Organization</span>
                  <span className="text-right font-medium text-slate-800">
                    {ticket.relatedOrgName}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Ticket Progress Timeline
            </h3>
            <ActivityTimeline items={activityItems} />
          </div>
        </div>
      </div>
    </div>
  );
}
