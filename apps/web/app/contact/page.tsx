import type { Metadata } from "next";
import { Mail } from "lucide-react";
import ContactSection from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact OfferSentra for offer verification support, organization onboarding inquiries, privacy questions, or PromptWars 2026 hackathon feedback.",
};

export default function ContactPage() {
  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <Mail className="h-3.5 w-3.5 text-blue-400" />
            <span>Contact OfferSentra</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Reach Out to Our Team
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Use the inquiry form to send feedback or review our project contact channels and platform overview.
          </p>
        </header>

        <ContactSection />
      </div>
    </div>
  );
}
