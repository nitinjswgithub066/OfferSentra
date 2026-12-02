"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, PanelLeft, Phone, Shield, ShieldCheck, SlidersHorizontal, User } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import LoadingState from "@/components/dashboard/LoadingState";
import SelectField from "@/components/dashboard/SelectField";
import { useSidebarPreference } from "@/components/dashboard/SidebarPreferenceContext";
import { CandidateSettingsPreferences, CandidateUser } from "@/lib/candidateTypes";
import {
  getCandidateMe,
  getCandidatePreferences,
  getDemoProfileExtras,
  saveCandidatePreferences,
  saveDemoProfileExtras,
} from "@/lib/candidateService";

export default function CandidateProfilePage() {
  const { collapsed, setCollapsedPreference } = useSidebarPreference();
  const [user, setUser] = useState<CandidateUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [prefs, setPrefs] = useState<CandidateSettingsPreferences | null>(null);
  const [saved, setSaved] = useState(false);
  const [prefSaved, setPrefSaved] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const me = await getCandidateMe();
      setUser(me);
      const extras = getDemoProfileExtras();
      setPhone(me?.candidateProfile?.contactNumber || extras.phone);
      setHeadline(extras.headline);
      setLocation(extras.location);
      setPrefs(getCandidatePreferences());
      setLoading(false);
    }
    loadProfile();
  }, []);

  if (loading) return <LoadingState label="Loading candidate profile..." />;
  if (!user || !prefs) return null;

  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "C";

  const completionFields = [
    Boolean(user.name),
    Boolean(user.email),
    Boolean(phone.trim()),
    Boolean(headline.trim() || user.candidateProfile?.program),
    Boolean(location.trim() || user.candidateProfile?.institution),
  ];
  const completionPct = Math.round(
    (completionFields.filter(Boolean).length / completionFields.length) * 100
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveDemoProfileExtras({ phone, headline, location });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const updateConnectedSetting = <K extends keyof CandidateSettingsPreferences>(
    key: K,
    value: CandidateSettingsPreferences[K]
  ) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    saveCandidatePreferences(next);
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="My Profile"
        description="View your verified account identity and configure settings connected directly to your Candidate Dashboard."
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Identity Summary Card */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xl font-extrabold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 truncate">{user.name}</h2>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                <Shield className="h-3 w-3" /> {user.role}
              </span>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Profile Completion</span>
              <span className="font-bold text-blue-600">{completionPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Account ID</span>
              <span className="font-mono text-slate-800">{user.id.slice(0, 12)}...</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Profile Created</span>
              <span className="text-slate-800">
                {user.candidateProfile?.createdAt
                  ? new Date(user.candidateProfile.createdAt).toLocaleDateString()
                  : "Active Account"}
              </span>
            </div>
          </div>
        </div>

        {/* Modular Profile Details Form */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Contact &amp; Candidate Details</h2>
            <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
              Local Preview Save
            </span>
          </div>

          {saved && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Profile details saved locally. Backend profile update endpoint is planned for next phase.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Full Name (Account)</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                  <User className="h-4 w-4 text-slate-400" />
                  <span>{user.name}</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Email (Verified Identity)</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 truncate">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-phone" className="text-xs font-semibold text-slate-700">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-headline" className="text-xs font-semibold text-slate-700">
                Role Focus / Program
              </label>
              <input
                id="prof-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full-Stack Engineer · B.Tech CS"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-loc" className="text-xs font-semibold text-slate-700">
                Institution / Location
              </label>
              <input
                id="prof-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru, India"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition"
            >
              Save Profile Preview
            </button>
          </form>
        </div>
      </div>

      {/* 3 Settings Connected Directly to the Project & Dashboard */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Connected Dashboard &amp; Project Preferences
              </h2>
              <p className="text-xs text-slate-500">
                Changes apply immediately to your Consent Center, My Offers table, and persistent dashboard sidebar.
              </p>
            </div>
          </div>

          {prefSaved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Synced to Dashboard
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Connected Setting 1: Default Consent Disclosure Scope */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Default Consent Scope
              </span>
              <Link href="/candidate/consent" className="text-[11px] font-semibold text-blue-600 hover:underline">
                Consent Center
              </Link>
            </div>
            <p className="text-[11px] text-slate-500">
              Pre-selects the disclosure scope when granting access to a company HR in Consent Center.
            </p>
            <SelectField
              aria-label="Default consent scope"
              value={prefs.defaultConsentScope}
              onChange={(e) =>
                updateConnectedSetting(
                  "defaultConsentScope",
                  e.target.value as CandidateSettingsPreferences["defaultConsentScope"]
                )
              }
              className="rounded-lg border border-slate-300 bg-white pl-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="ROLE_AND_STATUS_ONLY">Role &amp; Status Only</option>
              <option value="FULL_COMPENSATION">Full Compensation</option>
              <option value="ALL">All Details</option>
            </SelectField>
          </div>

          {/* Connected Setting 2: My Offers Default View & Density */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">My Offers Layout</span>
              <Link href="/candidate/offers" className="text-[11px] font-semibold text-blue-600 hover:underline">
                My Offers
              </Link>
            </div>
            <p className="text-[11px] text-slate-500">
              Controls the default table or card layout and row density on your My Offers page.
            </p>
            <SelectField
              aria-label="Default My Offers view"
              value={prefs.defaultOffersView}
              onChange={(e) =>
                updateConnectedSetting(
                  "defaultOffersView",
                  e.target.value as CandidateSettingsPreferences["defaultOffersView"]
                )
              }
              className="rounded-lg border border-slate-300 bg-white pl-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="table">Table View</option>
              <option value="cards">Card Grid View</option>
            </SelectField>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={prefs.compactTables}
                onChange={(e) => updateConnectedSetting("compactTables", e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
              />
              <span>Use compact table rows</span>
            </label>
          </div>

          {/* Connected Setting 3: Persistent Sidebar Layout */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <PanelLeft className="h-4 w-4 text-blue-600" />
                Sidebar Collapse State
              </span>
              <Link href="/candidate/dashboard" className="text-[11px] font-semibold text-blue-600 hover:underline">
                Dashboard
              </Link>
            </div>
            <p className="text-[11px] text-slate-500">
              Controls the persistent Candidate Sidebar width across all dashboard pages and restarts.
            </p>
            <SelectField
              aria-label="Sidebar collapse state"
              value={collapsed ? "collapsed" : "expanded"}
              onChange={(e) => {
                setCollapsedPreference(e.target.value === "collapsed");
                setPrefSaved(true);
                setTimeout(() => setPrefSaved(false), 2500);
              }}
              className="rounded-lg border border-slate-300 bg-white pl-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="expanded">Expanded (Icons + Labels)</option>
              <option value="collapsed">Collapsed (Icons Only)</option>
            </SelectField>
          </div>
        </div>
      </section>
    </div>
  );
}
