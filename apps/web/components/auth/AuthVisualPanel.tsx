import { ShieldCheck, Lock, Eye, History, UserCheck, Building2, FileText, CheckCircle2, Fingerprint } from "lucide-react";

export default function AuthVisualPanel() {
  const workflowNodes = [
    { label: "Candidate", icon: UserCheck },
    { label: "Offer Submission", icon: FileText },
    { label: "HR Verification", icon: Building2 },
    { label: "Trusted Result", icon: CheckCircle2 },
  ];

  const valuePoints = [
    {
      icon: Lock,
      title: "Candidate-First Privacy",
      description: "Granular consent controls restrict employer visibility until you grant permission.",
    },
    {
      icon: Eye,
      title: "Transparent Verification",
      description: "SHA-256 duplicate checks paired with authorized company HR confirmation.",
    },
    {
      icon: History,
      title: "Accountable Processes",
      description: "Append-only verification logs record every review, flag, and status decision.",
    },
  ];

  return (
    <aside
      aria-label="OfferSentra platform overview"
      className="relative hidden md:flex md:col-span-5 lg:col-span-6 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#060913] via-[#0B1222] to-[#0F172A] px-6 lg:px-10 xl:px-14 py-8 lg:py-10 text-white"
    >
      {/* Subtle Ambient Background Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl"
      />

      {/* Top Heading & Copy */}
      <div className="relative z-10 max-w-lg space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
          <span>Consent-Driven Verification</span>
        </div>
        <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
          Trust Every Offer. Verify Every Opportunity.
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          OfferSentra helps candidates, recruiters, and organizations build confidence in recruitment through transparent offer verification, candidate-controlled consent, and accountable verification workflows.
        </p>
      </div>

      {/* Central 3D Animated Document + Shield Visual */}
      <div className="relative z-10 my-6 flex flex-col items-center">
        <div className="relative w-full max-w-md">
          {/* 3D Floating Offer Document Card */}
          <div className="animate-float-3d relative rounded-2xl border border-slate-700/70 bg-gradient-to-b from-slate-900/95 to-[#080D1A] p-6 shadow-2xl">
            {/* Animated scan beam */}
            <div
              aria-hidden="true"
              className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-blue-500/15 to-transparent"
            />

            {/* Card Top Status Strip */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-md bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">Digital Offer Record</p>
                  <p className="text-[10px] text-slate-400">Private Authenticated Storage</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Verified Status
              </span>
            </div>

            {/* Layered Document Skeleton + Floating 3D Shield */}
            <div className="relative my-5 flex items-center justify-between gap-4">
              <div className="flex-1 space-y-2.5">
                <div className="h-2.5 w-3/4 rounded-full bg-slate-700/80" />
                <div className="h-2 w-full rounded-full bg-slate-800" />
                <div className="h-2 w-5/6 rounded-full bg-slate-800" />
                <div className="pt-2 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-mono text-blue-300">
                    <Fingerprint className="h-3 w-3 text-blue-400" />
                    SHA-256 Screened
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-mono text-slate-300">
                    <Lock className="h-3 w-3 text-indigo-400" />
                    Consent Gated
                  </span>
                </div>
              </div>

              {/* Layered SVG Verification Shield */}
              <div className="animate-shield-float shrink-0 rounded-2xl border border-blue-500/30 bg-gradient-to-b from-slate-800/90 to-slate-900/95 p-3 shadow-lg shadow-blue-950/50">
                <svg
                  viewBox="0 0 64 64"
                  className="h-14 w-14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M32 6L52 14V30C52 43.2 43.4 54.4 32 58C20.6 54.4 12 43.2 12 30V14L32 6Z"
                    fill="url(#authShieldFill)"
                    stroke="#60A5FA"
                    strokeWidth="2"
                  />
                  <path
                    d="M23 32L29 38L41 25"
                    stroke="#34D399"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient id="authShieldFill" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#1E3A8A" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#0F172A" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Connected 4-Node Workflow Visualization */}
            <div className="relative pt-3 border-t border-slate-800/90">
              <div
                aria-hidden="true"
                className="animate-flow-pulse absolute left-6 right-6 top-[29px] h-[2px] bg-gradient-to-r from-blue-500/30 via-indigo-400/60 to-emerald-400/50"
              />
              <div className="relative grid grid-cols-4 gap-1 text-center">
                {workflowNodes.map((node) => {
                  const Icon = node.icon;
                  return (
                    <div key={node.label} className="flex flex-col items-center gap-1.5">
                      <div className="h-7 w-7 rounded-full border border-slate-700 bg-slate-900 flex items-center justify-center text-blue-300 shadow-sm">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-[10px] font-medium leading-tight text-slate-300">
                        {node.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Three Trust / Value Points */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-4 border-t border-slate-800/90 pt-5">
        {valuePoints.map((point) => {
          const Icon = point.icon;
          return (
            <div key={point.title} className="space-y-1.5">
              <div className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                <Icon className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-bold text-white">{point.title}</h3>
              <p className="text-[11px] leading-relaxed text-slate-400">{point.description}</p>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
