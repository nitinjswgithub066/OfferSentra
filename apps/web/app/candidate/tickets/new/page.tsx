"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Lock, Paperclip, Send } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import SelectField from "@/components/dashboard/SelectField";
import {
  OfferItem,
  OrgItem,
  SupportTicket,
  TicketCategory,
  TicketPriority,
} from "@/lib/candidateTypes";
import {
  formatOrgWithHR,
  getCandidateOffers,
  getDemoTickets,
  getOrganizations,
  saveDemoTickets,
  submitBackendFraudReport,
} from "@/lib/candidateService";

const CATEGORIES: TicketCategory[] = [
  "Offer Verification Issue",
  "Suspicious Offer",
  "Organization Complaint",
  "HR Communication Issue",
  "Account Issue",
  "Technical Problem",
  "General Support",
];

export default function NewCandidateTicketPage() {
  const router = useRouter();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);

  const [category, setCategory] = useState<TicketCategory>("Offer Verification Issue");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [relatedOfferId, setRelatedOfferId] = useState("");
  const [relatedOrgId, setRelatedOrgId] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Normal");
  const [attachmentName, setAttachmentName] = useState("");
  const [alsoFileBackendFraud, setAlsoFileBackendFraud] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCandidateOffers().then(setOffers).catch(() => setOffers([]));
    getOrganizations().then(setOrgs).catch(() => setOrgs([]));
  }, []);

  const isFraudEligible =
    (category === "Suspicious Offer" || category === "Organization Complaint") &&
    Boolean(relatedOrgId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (subject.trim().length < 5 || description.trim().length < 10) {
      setError("Please provide a descriptive subject (5+ chars) and detailed description (10+ chars).");
      return;
    }

    setSubmitting(true);

    try {
      if (isFraudEligible && alsoFileBackendFraud) {
        await submitBackendFraudReport({
          reportedEntityType: "ORGANIZATION",
          reportedEntityId: relatedOrgId,
          reason: `${category}: ${subject.trim()}`,
          description: description.trim(),
        });
      }

      const now = new Date().toISOString();
      const randSuffix = String(Math.floor(100000 + Math.random() * 900000));
      const matchedOffer = offers.find((o) => o.id === relatedOfferId);
      const matchedOrg = orgs.find((o) => o.id === relatedOrgId);

      const newTicket: SupportTicket = {
        id: `demo-tkt-${Date.now()}`,
        demoReference: `DEMO-OS-2026-${randSuffix}`,
        subject: subject.trim(),
        description: description.trim(),
        category,
        status: "Open",
        priority,
        assignedTeam:
          category === "Suspicious Offer" || category === "Organization Complaint"
            ? "Trust & Governance (Demo)"
            : "Candidate Support (Demo)",
        relatedOfferId: matchedOffer?.id,
        relatedOfferLabel: matchedOffer
          ? `${matchedOffer.company.name} — ${matchedOffer.roleTitle}`
          : undefined,
        relatedOrgId: matchedOrg?.id,
        relatedOrgName: matchedOrg?.name,
        createdAt: now,
        updatedAt: now,
        isDemo: true,
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderName: "Candidate (You)",
            senderRole: "CANDIDATE",
            body: description.trim(),
            attachmentName: attachmentName || undefined,
            createdAt: now,
          },
        ],
        activities: [
          {
            id: `act-${Date.now()}`,
            label: "Demo ticket created",
            timestamp: now,
            actor: "Candidate",
          },
        ],
      };

      const existing = getDemoTickets();
      saveDemoTickets([newTicket, ...existing]);
      router.push(`/candidate/tickets/${newTicket.id}`);
    } catch (err: any) {
      setError(err.message || "Unable to submit ticket.");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Create Support Ticket"
        description="Submit an offer dispute, suspicious offer report, or support inquiry."
        badge="Demo Reference Mode"
        actions={
          <Link
            href="/candidate/tickets"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tickets
          </Link>
        }
      />

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 flex items-start gap-2.5">
        <Lock className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
        <p>
          Server-generated ticket IDs (such as <code className="font-mono">OS-2026-000123</code>) will be assigned once the backend ticketing service is enabled. Currently, created entries receive a clearly marked <code className="font-mono">DEMO-OS-2026-...</code> identifier stored locally in your browser.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="tkt-category" className="text-xs font-semibold text-slate-700">
                Ticket Category
              </label>
              <SelectField
                id="tkt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="rounded-xl border border-slate-300 pl-3.5 py-2.5 text-xs sm:text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tkt-priority" className="text-xs font-semibold text-slate-700">
                Priority
              </label>
              <SelectField
                id="tkt-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="rounded-xl border border-slate-300 pl-3.5 py-2.5 text-xs sm:text-sm bg-white"
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </SelectField>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tkt-subject" className="text-xs font-semibold text-slate-700">
              Subject
            </label>
            <input
              id="tkt-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Summarize your issue or report clearly..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="tkt-offer" className="text-xs font-semibold text-slate-700">
                Related Offer (Optional)
              </label>
              <SelectField
                id="tkt-offer"
                value={relatedOfferId}
                onChange={(e) => setRelatedOfferId(e.target.value)}
                className="rounded-xl border border-slate-300 pl-3.5 py-2.5 text-xs sm:text-sm bg-white"
              >
                <option value="">None selected</option>
                {offers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.company.name} — {o.roleTitle}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tkt-org" className="text-xs font-semibold text-slate-700">
                Related Organization (with Connected HR)
              </label>
              <SelectField
                id="tkt-org"
                value={relatedOrgId}
                onChange={(e) => setRelatedOrgId(e.target.value)}
                className="rounded-xl border border-slate-300 pl-3.5 py-2.5 text-xs sm:text-sm bg-white"
              >
                <option value="">None selected</option>
                {orgs.map((org) => (
                  <option key={org.id} value={org.id}>
                    {formatOrgWithHR(org)}
                  </option>
                ))}
              </SelectField>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tkt-desc" className="text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="tkt-desc"
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed context, dates, or suspicious indicators..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Evidence Attachment (Optional — UI Preview)
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-600 cursor-pointer hover:border-blue-400">
              <Paperclip className="h-4 w-4 text-slate-400" />
              <span>{attachmentName || "Select a screenshot or supporting PDF..."}</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) setAttachmentName(e.target.files[0].name);
                }}
              />
            </label>
          </div>

          {isFraudEligible && (
            <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={alsoFileBackendFraud}
                onChange={(e) => setAlsoFileBackendFraud(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-600"
              />
              <span>
                Also file an official Fraud Report in the Admin Governance queue (<code className="font-mono">POST /api/fraud-reports</code>) for this organization. Reported organizations cannot view candidate fraud reports.
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? "Submitting..." : "Submit Ticket"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
