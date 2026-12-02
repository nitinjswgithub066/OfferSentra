"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, MonitorSmartphone, PanelLeft, Shield } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import { useSidebarPreference } from "@/components/dashboard/SidebarPreferenceContext";
import { CandidateSettingsPreferences } from "@/lib/candidateTypes";
import {
  getCandidatePreferences,
  saveCandidatePreferences,
} from "@/lib/candidateService";

export default function CandidateSettingsPage() {
  const { collapsed, setCollapsedPreference } = useSidebarPreference();
  const [prefs, setPrefs] = useState<CandidateSettingsPreferences | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPrefs(getCandidatePreferences());
  }, []);

  if (!prefs) return null;

  const updatePref = (key: keyof CandidateSettingsPreferences, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    saveCandidatePreferences(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Account Settings"
        description="Manage workspace layout preferences, notification controls, and security quick links."
      />

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Preferences saved locally in your browser.</span>
        </div>
      )}

      {/* Workspace & Appearance Preferences */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <PanelLeft className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Workspace &amp; Appearance</h2>
        </div>

        <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-slate-800">Collapsed Sidebar by Default</p>
            <p className="text-xs text-slate-500">
              Persisted in localStorage (`offersentra-candidate-sidebar-collapsed`) across refreshes and sessions.
            </p>
          </div>
          <input
            type="checkbox"
            checked={collapsed}
            onChange={(e) => setCollapsedPreference(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
        </label>

        <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-slate-800">Require Confirmation on Consent Actions</p>
            <p className="text-xs text-slate-500">
              Show confirmation prompts before revoking organization permissions.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.requireConsentConfirmation}
            onChange={(e) => updatePref("requireConsentConfirmation", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
        </label>
      </section>

      {/* Notification Preferences */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Notification Preferences (Demo)</h2>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-slate-800">Offer Verification Updates</p>
            <p className="text-xs text-slate-500">Notify when an organization verifies or rejects a submission.</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.emailOfferUpdates}
            onChange={(e) => updatePref("emailOfferUpdates", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
        </label>

        <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-slate-800">Consent Grant &amp; Revocation Alerts</p>
            <p className="text-xs text-slate-500">Alert whenever consent permissions are updated or revoked.</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.emailConsentAlerts}
            onChange={(e) => updatePref("emailConsentAlerts", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
        </label>

        <label className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-slate-800">Security &amp; Device Alerts</p>
            <p className="text-xs text-slate-500">Notify on new device logins or administrative session holds.</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.emailSecurityAlerts}
            onChange={(e) => updatePref("emailSecurityAlerts", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
        </label>
      </section>

      {/* Security Quick Link */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Session &amp; Device Security</h2>
            <p className="text-xs text-slate-500">
              Review connected devices, copy Session IDs, revoke logins, or appeal restricted sessions.
            </p>
          </div>
        </div>

        <Link
          href="/candidate/sessions"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white shrink-0"
        >
          <MonitorSmartphone className="h-4 w-4" /> Manage Sessions
        </Link>
      </section>
    </div>
  );
}
