"use client";

import { useState } from "react";
import { Paperclip, Send } from "lucide-react";

interface TicketReplyComposerProps {
  disabled?: boolean;
  onSendReply: (body: string, attachmentName?: string) => void;
}

export default function TicketReplyComposer({
  disabled = false,
  onSendReply,
}: TicketReplyComposerProps) {
  const [body, setBody] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() || disabled) return;
    onSendReply(body.trim(), attachmentName);
    setBody("");
    setAttachmentName(undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <label htmlFor="ticket-reply" className="block text-xs font-bold text-slate-700">
        Add Reply or Requested Information
      </label>
      <textarea
        id="ticket-reply"
        rows={3}
        disabled={disabled}
        required
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={
          disabled
            ? "This ticket is closed/resolved. Reopen to add further comments."
            : "Write a response to support/reviewers..."
        }
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer">
          <Paperclip className="h-3.5 w-3.5" />
          <span>{attachmentName ? `Attached: ${attachmentName}` : "Attach file (UI preview)"}</span>
          <input
            type="file"
            disabled={disabled}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) setAttachmentName(e.target.files[0].name);
            }}
          />
        </label>

        <button
          type="submit"
          disabled={disabled || !body.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Send Reply</span>
        </button>
      </div>
    </form>
  );
}
