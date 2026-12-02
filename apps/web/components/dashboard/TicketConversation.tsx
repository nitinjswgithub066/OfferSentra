import { Paperclip, ShieldCheck, User } from "lucide-react";
import { TicketMessage } from "@/lib/candidateTypes";

export default function TicketConversation({ messages }: { messages: TicketMessage[] }) {
  return (
    <div className="space-y-3">
      {messages.map((msg) => {
        const isCandidate = msg.senderRole === "CANDIDATE";

        return (
          <div
            key={msg.id}
            className={`rounded-xl border p-4 space-y-2 ${
              isCandidate
                ? "bg-blue-50/50 border-blue-200/80 ml-0 sm:ml-6"
                : "bg-white border-slate-200 mr-0 sm:mr-6"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center ${
                    isCandidate
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-white"
                  }`}
                >
                  {isCandidate ? <User className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900">{msg.senderName}</span>
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {msg.senderRole}
                  </span>
                </div>
              </div>
              <span className="text-[10px] text-slate-400">
                {new Date(msg.createdAt).toLocaleString()}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {msg.body}
            </p>

            {msg.attachmentName && (
              <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
                <Paperclip className="h-3 w-3 text-slate-400" />
                <span>{msg.attachmentName}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
