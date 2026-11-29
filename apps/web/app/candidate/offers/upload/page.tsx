"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";
import { Upload, ArrowLeft, FileText, AlertCircle, Building2 } from "lucide-react";

interface OrgItem {
  id: string;
  name: string;
  domain: string;
}

export default function OfferUploadPage() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [ctcFixed, setCtcFixed] = useState("");
  const [ctcVariable, setCtcVariable] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithAuth("/api/organizations")
      .then((res) => res.json())
      .then((data) => setOrgs(data.organizations || []))
      .catch(console.error);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.size > 5 * 1024 * 1024) {
        setError("File size cannot exceed 5MB.");
        return;
      }
      setFile(selected);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select your offer letter document (PDF or image).");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("companyId", companyId);
    formData.append("roleTitle", roleTitle);
    formData.append("ctcFixed", ctcFixed);
    formData.append("ctcVariable", ctcVariable || "0");
    formData.append("joiningDate", joiningDate);
    formData.append("document", file);

    try {
      const res = await fetchWithAuth("/api/offers", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to upload offer.");
        setLoading(false);
        return;
      }

      router.push("/candidate/dashboard");
    } catch (err: any) {
      setError(err.message || "Network error uploading offer.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      <Link
        href="/candidate/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Upload Recruitment Offer</h1>
          <p className="text-xs text-slate-500">
            Submit your offer letter and compensation metadata for company verification and privacy gates.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Company Selection */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700" htmlFor="company">
              Hiring Organization
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <select
                id="company"
                required
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select issuing organization...</option>
                {orgs.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.domain})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Role Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700" htmlFor="role">
              Designation / Role Title
            </label>
            <input
              id="role"
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. Member of Technical Staff"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Compensation Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700" htmlFor="fixed">
                Fixed CTC (₹ INR Annual)
              </label>
              <input
                id="fixed"
                type="number"
                required
                min="0"
                step="1000"
                value={ctcFixed}
                onChange={(e) => setCtcFixed(e.target.value)}
                placeholder="e.g. 1500000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700" htmlFor="variable">
                Variable / Performance (₹ INR Annual)
              </label>
              <input
                id="variable"
                type="number"
                min="0"
                step="1000"
                value={ctcVariable}
                onChange={(e) => setCtcVariable(e.target.value)}
                placeholder="e.g. 200000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Joining Date */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700" htmlFor="date">
              Expected Joining Date
            </label>
            <input
              id="date"
              type="date"
              required
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* File Upload Drag & Drop Area */}
          <div className="space-y-1 pt-2">
            <label className="text-xs font-semibold text-slate-700">
              Offer Letter Document (PDF / PNG / JPG, max 5MB)
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-indigo-400 transition bg-slate-50/50">
              <input
                type="file"
                id="docUpload"
                accept=".pdf,image/png,image/jpeg"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="docUpload" className="cursor-pointer space-y-2 block">
                <Upload className="h-8 w-8 text-indigo-500 mx-auto" />
                <span className="block text-xs font-medium text-slate-700">
                  {file ? file.name : "Click to select file or drag and drop here"}
                </span>
                <span className="block text-[11px] text-slate-400">
                  SHA-256 fingerprint will be computed immediately to prevent duplicate forged claims.
                </span>
              </label>
            </div>
            {file && (
              <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs p-2 rounded-lg mt-2">
                <FileText className="h-4 w-4" />
                <span className="font-medium">{file.name}</span>
                <span className="text-[10px] text-slate-500">({(file.size / 1024).toFixed(0)} KB)</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg text-xs shadow-sm transition disabled:opacity-50"
          >
            {loading ? "Computing fingerprint & uploading..." : "Submit Offer for Verification"}
          </button>
        </form>
      </div>
    </div>
  );
}
