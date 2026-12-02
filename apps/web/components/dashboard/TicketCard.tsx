import Link from "next/link";
import { Calendar, MessageSquare, ArrowRight } from "lucide-react";
import { SupportTicket } from "@/lib/candidateTypes";
import StatusBadge from "./StatusBadge";

export default function TicketCard({ ticket }: { ticket: SupportTicket }) {
  return (
    <Link
      href={`/candidate/tickets/${ticket.id}`}
      className="block bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-blue-300 hover:shadow-md transition space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
              {ticket.demoReference}
            </span>
            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              {ticket.category}
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 pt-1">{ticket.subject}</h3>
        </div>

        <StatusBadge status={ticket.status} />
      </div>

      <p className="text-xs text-slate-600 line-clamp-2">{ticket.description}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span>Team: {ticket.assignedTeam}</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" /> Updated {new Date(ticket.updatedAt).toLocaleDateString()}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3 w-3" /> {ticket.messages.length} message(s)
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
          Open Thread <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}
