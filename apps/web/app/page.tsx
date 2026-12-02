import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Eye,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileWarning,
  CopyCheck,
  UserCheck,
  Fingerprint,
  SlidersHorizontal,
  History,
  Database,
  KeyRound,
  FileLock2,
  ClipboardCheck,
  ShieldAlert,
} from "lucide-react";
import Hero3DShowcase from "@/components/Hero3DShowcase";
import MarketPreviewSection from "@/components/MarketPreviewSection";
import FaqAccordion from "@/components/FaqAccordion";

export default function Home() {
  const trustProblems = [
    {
      icon: FileWarning,
      title: "Fake or Suspicious Offer Letters",
      description:
        "Protect hiring ecosystems from forged PDFs and unauthorized third-party claims with verifiable records tied directly to registered organizations.",
    },
    {
      icon: CopyCheck,
      title: "Duplicate Offer Submissions",
      description:
        "Automatically screen uploaded documents using SHA-256 file hashes and offer metadata checks so duplicate claims are flagged before review.",
    },
    {
      icon: ClipboardCheck,
      title: "Difficult Offer Verification",
      description:
        "Replace slow manual email verification threads with a structured HR queue where authorized company teams confirm or reject claims clearly.",
    },
    {
      icon: UserCheck,
      title: "Permissionless Sharing & Low Transparency",
      description:
        "Eliminate unconsented candidate checks and unclear status tracking through per-offer consent gates and append-only verification logs.",
    },
  ];

  const howItWorksSteps = [
    {
      step: "01",
      title: "Submit an Offer",
      description:
        "Candidates upload their offer documents (PDF, JPG, or PNG) along with organization, compensation, and joining date details.",
    },
    {
      step: "02",
      title: "Document Screening",
      description:
        "The system computes SHA-256 document fingerprints and checks metadata to identify potential duplicate submissions for review.",
    },
    {
      step: "03",
      title: "HR Verification",
      description:
        "Authorized HR representatives from the relevant organization review eligible offers in their queue and confirm authenticity.",
    },
    {
      step: "04",
      title: "Consent & Tracking",
      description:
        "Candidates control which verified details prospective organizations can access, while verification actions are logged.",
    },
  ];

  const platformFeatures = [
    {
      icon: CheckCircle2,
      title: "Offer Verification",
      description:
        "Structured verification queue enabling verified employer HR teams to confirm submitted claims or issue pre-verified direct offers.",
    },
    {
      icon: Fingerprint,
      title: "Document Fingerprint Matching",
      description:
        "Computes SHA-256 cryptographic hashes on uploaded files alongside metadata checks to detect and flag duplicate submissions.",
    },
    {
      icon: SlidersHorizontal,
      title: "Candidate Consent Management",
      description:
        "Granular per-offer consent permissions letting candidates grant Role-Only, Full Compensation, or All visibility—and revoke anytime.",
    },
    {
      icon: ShieldAlert,
      title: "Fraud Reporting",
      description:
        "Authenticated reporting workflow allowing users to submit suspicious entities with descriptions and evidence for admin investigation.",
    },
    {
      icon: History,
      title: "Verification Audit Trail",
      description:
        "Append-only verification events capturing submissions, duplicate flags, HR decisions, and candidate status updates with actors and reasons.",
    },
    {
      icon: Eye,
      title: "Market Transparency",
      description:
        "Public compensation benchmarks aggregated strictly from verified offers without exposing individual candidate identities.",
    },
  ];

  const securityControls = [
    {
      icon: UserCheck,
      title: "Role-Based Access Control",
      description:
        "Centralized API authorization enforces strict boundaries between Candidate, HR, Organization Admin, and Platform Admin routes.",
    },
    {
      icon: SlidersHorizontal,
      title: "Candidate-Controlled Consent",
      description:
        "Prospective HR candidate lookups only return offers where the candidate actively granted non-revoked consent to that organization.",
    },
    {
      icon: Database,
      title: "Private Document Storage",
      description:
        "Offer files are uploaded as authenticated private Cloudinary assets (or a restricted local vault in development), never public URLs.",
    },
    {
      icon: FileLock2,
      title: "Restricted Document Access",
      description:
        "Authorized viewers receive short-lived signed URLs expiring after 1 hour only after passing offer ownership or org-level checks.",
    },
    {
      icon: History,
      title: "Traceable Verification Activities",
      description:
        "Every offer submission, verification outcome, duplicate flag, and status change writes an append-only audit event.",
    },
    {
      icon: KeyRound,
      title: "Secure Authentication",
      description:
        "Uses argon2id password hashing, JWT access/refresh token rotation with reuse detection, Double-Submit CSRF protection, and auth rate limiting.",
    },
  ];

  return (
    <div className="w-full">
      {/* 1. Existing Hero Section (Enhanced for Dark Professional SaaS + 3D Interactive Visual) */}
      <section className="relative overflow-hidden py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-300 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                <span>PromptWars 2026 · Recruitment Verification Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Verify recruitment offers with{" "}
                <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  candidate consent
                </span>{" "}
                &amp; zero fraud.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                OfferSentra allows candidates to upload and prove their offers, empowers HR to verify authenticity without data leaks, and detects duplicates and fake letters through tamper-evident audit trails.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg shadow-sm transition"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/transparency"
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold px-6 py-3 rounded-lg transition"
                >
                  <Eye className="h-4 w-4 text-blue-400" />
                  <span>View Market Transparency</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Hero3DShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Existing Feature Highlights (3 Core Pillars) */}
      <section className="py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <div className="bg-slate-900/75 p-6 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-white">1. Offer Authenticity</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Real verification backed by authorized company HR confirmation and SHA-256 fingerprint matching to flag suspicious or duplicate offers before issuance.
              </p>
            </div>

            <div className="bg-slate-900/75 p-6 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-white">2. Candidate Privacy</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Granular per-offer consent gates. Recruiters can only query your verified offers if you actively granted permission, with strict role-only or compensation scope options.
              </p>
            </div>

            <div className="bg-slate-900/75 p-6 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
              <div className="h-10 w-10 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-white">3. Fraud Accountability</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Evidence-backed reporting queue with administrator investigations and blacklist appeals. Immutable append-only audit events for every decision.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Existing "Choose Your Path to Get Started" Section */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-b from-slate-900 to-[#0B1120] border border-slate-800 text-white p-8 sm:p-10 rounded-2xl">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Choose your path to get started
              </h2>
              <p className="text-sm text-slate-300">
                Whether you are a job seeker holding an offer, a recruiter verifying claims, or an administrator.
              </p>
              <div className="grid sm:grid-cols-3 gap-4 pt-4">
                <Link
                  href="/signup?role=CANDIDATE"
                  className="bg-slate-950/70 hover:bg-slate-800 p-5 rounded-xl border border-slate-800 hover:border-blue-500/50 text-center transition flex flex-col items-center justify-center gap-2"
                >
                  <span className="font-semibold text-white">Candidates</span>
                  <span className="text-xs text-slate-400">Upload &amp; manage offers</span>
                </Link>

                <Link
                  href="/signup?role=HR"
                  className="bg-slate-950/70 hover:bg-slate-800 p-5 rounded-xl border border-slate-800 hover:border-blue-500/50 text-center transition flex flex-col items-center justify-center gap-2"
                >
                  <span className="font-semibold text-white">HR &amp; Companies</span>
                  <span className="text-xs text-slate-400">Verify &amp; query offers</span>
                </Link>

                <Link
                  href="/login"
                  className="bg-slate-950/70 hover:bg-slate-800 p-5 rounded-xl border border-slate-800 hover:border-blue-500/50 text-center transition flex flex-col items-center justify-center gap-2"
                >
                  <span className="font-semibold text-white">Admin &amp; Coordinators</span>
                  <span className="text-xs text-slate-400">Review fraud &amp; reports</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section A: Why OfferSentra? */}
      <section id="why-offersentra" className="py-16 sm:py-20 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Why OfferSentra
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Recruitment Deserves More Trust.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Hiring workflows often break down around unverified offer letters, duplicate submissions, unauthorized background inquiries, and opaque decisions. OfferSentra gives candidates, HR teams, and coordinators a shared verification workflow built around explicit consent.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustProblems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-blue-500/40 transition"
                >
                  <div className="h-10 w-10 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section B: How OfferSentra Works */}
      <section id="how-it-works" className="py-16 sm:py-20 border-t border-slate-800/80 bg-[#05080F]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Simple, Transparent, and Consent-Driven Verification.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              From initial document upload to HR verification and revocable sharing, every step is structured and accountable.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {howItWorksSteps.map((item, idx) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-slate-800 bg-slate-900/75 p-6 space-y-4 hover:-translate-y-1 transition-transform duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 text-xs font-mono font-bold text-blue-300">
                    {item.step}
                  </span>
                  {idx < howItWorksSteps.length - 1 && (
                    <ArrowRight className="hidden lg:block h-4 w-4 text-slate-600" aria-hidden="true" />
                  )}
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Platform Features */}
      <section id="features" className="py-16 sm:py-20 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Everything Needed for Trusted Offer Verification.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Designed around real recruitment verification workflows, privacy boundaries, and administrative oversight.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {platformFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/50 hover:bg-slate-900"
                >
                  <div className="h-10 w-10 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section D: Security & Privacy */}
      <section id="security" className="py-16 sm:py-20 border-t border-slate-800/80 bg-[#05080F]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Security &amp; Privacy Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Your Data. Your Permission. Your Control.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Security controls are enforced directly across our API middleware, private storage service, and role permissions—without overstating external certifications.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {securityControls.map((control) => {
              const Icon = control.icon;
              return (
                <div
                  key={control.title}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{control.title}</h3>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{control.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section E: Market Transparency Preview */}
      <MarketPreviewSection />

      {/* Section F: Frequently Asked Questions */}
      <section id="faq" className="py-16 sm:py-20 border-t border-slate-800/80 bg-[#05080F]/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-300">
              Clear answers about how OfferSentra handles verification, duplicate checks, candidate consent, and document access.
            </p>
          </div>

          <FaqAccordion />

          <div className="text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 transition"
            >
              <span>View dedicated FAQ page</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section G: Final Call to Action */}
      <section className="py-16 sm:py-20 border-t border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-[#0E172A] to-slate-900 p-8 sm:p-12 text-center space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Make Every Offer Count. Make Every Verification Matter.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Build trust in recruitment with transparent verification, candidate-controlled consent, and accountable processes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/transparency"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/70 hover:bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-200 transition"
              >
                <Eye className="h-4 w-4 text-blue-400" />
                <span>Explore Market Transparency</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
