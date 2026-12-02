"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, Github, Send, CheckCircle2, ShieldCheck, ArrowRight, ChevronDown } from "lucide-react";

export default function ContactSection() {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setTopic("General Inquiry");
    setMessage("");
  };

  return (
    <section
      id="contact"
      className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/90 to-[#0B1120] p-6 sm:p-10 space-y-8"
    >
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
          Contact &amp; Support
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Get in Touch With OfferSentra
        </h2>
        <p className="text-sm text-slate-300 max-w-2xl">
          Have questions about offer verification, consent controls, or hackathon feedback? Send a message or review our project contact details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Part: Interactive Contact Form */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#070B14]/90 p-6 sm:p-7">
          {submitted && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              <p>
                Inquiry recorded in demo preview. Direct backend email dispatch is not active yet—for live follow-up, please use the repository or demo contact channels listed alongside.
              </p>
            </div>
          )}

          {!mounted ? (
            <div className="space-y-4 animate-pulse" aria-hidden="true">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="h-16 rounded-lg bg-slate-900/70 border border-slate-800" />
                <div className="h-16 rounded-lg bg-slate-900/70 border border-slate-800" />
              </div>
              <div className="h-16 rounded-lg bg-slate-900/70 border border-slate-800" />
              <div className="h-28 rounded-lg bg-slate-900/70 border border-slate-800" />
              <div className="h-10 w-36 rounded-lg bg-slate-800" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-300">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nitin Jaiswal"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-300">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-topic" className="block text-xs font-semibold text-slate-300">
                  Inquiry Topic
                </label>
                <div className="relative">
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-900 pl-3.5 pr-11 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Candidate Verification Help">Candidate Verification Help</option>
                    <option value="HR & Organization Onboarding">HR &amp; Organization Onboarding</option>
                    <option value="Privacy & Fraud Reporting">Privacy &amp; Fraud Reporting</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-300">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or feedback here..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition w-full sm:w-auto"
              >
                <Send className="h-4 w-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>

        {/* Right Part: Contact Info & Site Overview */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#070B14]/90 p-6 sm:p-7 space-y-6">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Contact Information</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email (Demo Contact)</p>
                  <p className="font-medium text-white">contact@offersentra.demo</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Phone (Demo Helpline)</p>
                  <p className="font-medium text-white">+1 (555) 014-8920</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0">
                  <Github className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">GitHub Repository</p>
                  <a
                    href="https://github.com/nitinjswgithub066/OfferSentra"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-400 hover:text-blue-300 transition break-all"
                  >
                    github.com/nitinjswgithub066/OfferSentra
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
              <ShieldCheck className="h-4 w-4" />
              <span>About This Platform</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              OfferSentra is a PromptWars 2026 recruitment trust platform built to stop fake offer letters, flag duplicate submissions via SHA-256 hashing, protect candidate privacy through revocable consent gates, and publish anonymized compensation insights.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
              <Link
                href="/faq"
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition"
              >
                <span>Explore FAQ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/transparency"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition"
              >
                <span>Market Transparency</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
