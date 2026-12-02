"use client";

import { useEffect, useState } from "react";
import { Lock, MessageSquare, Paperclip, Send, Star, X } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import SelectField from "@/components/dashboard/SelectField";
import { SupportTicketVisual3D } from "@/components/dashboard/CandidateVisuals";
import { FeedbackCategory, FeedbackItem } from "@/lib/candidateTypes";
import { getDemoFeedbackList, saveDemoFeedbackList } from "@/lib/candidateService";

const CATEGORIES: FeedbackCategory[] = [
  "UI/UX Improvement",
  "Feature Suggestion",
  "Technical Experience",
  "Verification Experience",
  "General Feedback",
];

export default function CandidateFeedbackPage() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [category, setCategory] = useState<FeedbackCategory>("UI/UX Improvement");
  const [rating, setRating] = useState(5);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [detailItem, setDetailItem] = useState<FeedbackItem | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setItems(getDemoFeedbackList());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const entry: FeedbackItem = {
      id: `demo-fb-${Date.now()}`,
      category,
      rating,
      subject: subject.trim(),
      description: description.trim(),
      attachmentName: attachmentName || undefined,
      status: "Received (Demo)",
      createdAt: new Date().toISOString(),
      isDemo: true,
    };

    const next = [entry, ...items];
    setItems(next);
    saveDemoFeedbackList(next);
    setSubject("");
    setDescription("");
    setAttachmentName("");
    setRating(5);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Feedback"
        description="Share private product suggestions, verification UX feedback, or technical observations. Kept strictly separate from Reports."
        badge="Private Demo Store"
      />

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
        <Lock className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          Feedback is private and is never published publicly on OfferSentra. For fraud or suspicious offer reports, use{" "}
          <strong className="text-slate-800">Reports &amp; Tickets</strong> instead.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submission Form */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Submit Feedback</h2>

          {savedNotice && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              Feedback saved in local demo preview. Backend persistence will sync once the feedback endpoint is wired.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="fb-category" className="text-xs font-semibold text-slate-700">
                Feedback Category
              </label>
              <SelectField
                id="fb-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="rounded-xl border border-slate-300 pl-3.5 py-2.5 text-xs sm:text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 block">Experience Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    className={`p-1.5 rounded-lg border transition ${
                      star <= rating
                        ? "border-amber-200 bg-amber-50 text-amber-500"
                        : "border-slate-200 bg-slate-50 text-slate-300"
                    }`}
                  >
                    <Star className={`h-4 w-4 ${star <= rating ? "fill-amber-400" : ""}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fb-subject" className="text-xs font-semibold text-slate-700">
                Subject
              </label>
              <input
                id="fb-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your suggestion..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fb-desc" className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="fb-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share what worked well or what could be improved..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm resize-y"
              />
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 cursor-pointer hover:border-blue-400">
              <Paperclip className="h-4 w-4 text-slate-400" />
              <span>{attachmentName || "Optional attachment (UI preview)"}</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) setAttachmentName(e.target.files[0].name);
                }}
              />
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition"
            >
              <Send className="h-4 w-4" /> Submit Feedback
            </button>
          </form>
        </div>

        {/* Previous Feedback List */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Your Previous Feedback</h2>

            {items.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No feedback submitted yet"
                description="Share feedback on the left to help improve OfferSentra."
                illustration={<SupportTicketVisual3D />}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDetailItem(item)}
                    className="w-full text-left py-3.5 hover:bg-slate-50 rounded-lg px-2 transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-blue-600">{item.category}</span>
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{item.subject}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Rating: {item.rating}/5</span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Detail Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-semibold text-blue-600">{detailItem.category}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{detailItem.subject}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close feedback detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{detailItem.description}</p>
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>Rating: {detailItem.rating}/5</span>
              <span>Status: {detailItem.status}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
