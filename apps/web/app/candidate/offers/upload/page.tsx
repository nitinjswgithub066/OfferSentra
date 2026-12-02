"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Building2, ChevronDown, FileText, Upload } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import ConfirmationDialog from "@/components/dashboard/ConfirmationDialog";
import SelectField from "@/components/dashboard/SelectField";
import { UploadDropzoneVisual3D } from "@/components/dashboard/CandidateVisuals";
import { OrgItem } from "@/lib/candidateTypes";
import { formatOrgWithHR, getOrganizations, uploadCandidateOffer } from "@/lib/candidateService";

const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg"]);

export default function OfferUploadPage() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [ctcFixed, setCtcFixed] = useState("");
  const [ctcVariable, setCtcVariable] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOrganizations().then(setOrgs).catch(console.error);
  }, []);

  const validateAndSetFile = (selected: File) => {
    if (!ALLOWED_TYPES.has(selected.type)) {
      setError("Unsupported file type. Only PDF, PNG, and JPG files are accepted.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File size cannot exceed 5MB.");
      return;
    }
    setFile(selected);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!companyId || !roleTitle.trim() || !ctcFixed || !joiningDate) {
      setError("Please complete all required offer fields.");
      return;
    }
    if (!file) {
      setError("Please attach your offer letter document (PDF, PNG, or JPG).");
      return;
    }
    setConfirmOpen(true);
  };

  const executeUpload = async () => {
    if (!file) return;
    setConfirmOpen(false);
    setLoading(true);
    setProgress(25);
    setError(null);

    const formData = new FormData();
    formData.append("companyId", companyId);
    formData.append("roleTitle", roleTitle.trim());
    formData.append("ctcFixed", ctcFixed);
    formData.append("ctcVariable", ctcVariable || "0");
    formData.append("joiningDate", joiningDate);
    formData.append("document", file);

    const timer = window.setInterval(() => {
      setProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 250);

    try {
      await uploadCandidateOffer(formData);
      window.clearInterval(timer);
      setProgress(100);
      router.push("/candidate/offers");
    } catch (err: any) {
      window.clearInterval(timer);
      setProgress(0);
      setError(err.message || "Network error uploading offer.");
      setLoading(false);
    }
  };

  const selectedOrg = orgs.find((o) => o.id === companyId);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Upload Offer Letter"
        description="Submit your offer document into private vault storage for SHA-256 fingerprint screening and HR verification."
        actions={
          <Link
            href="/candidate/offers"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Offers
          </Link>
        }
      />

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePreSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-company">
                Hiring Organization (with Connected HR)
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select
                  id="upload-company"
                  required
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full appearance-none pl-9 pr-12 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select issuing organization...</option>
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      {formatOrgWithHR(org)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-role">
                Job Title / Designation
              </label>
              <input
                id="upload-role"
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g. Software Engineer II"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-type">
                Employment Type (UI Context)
              </label>
              <SelectField
                id="upload-type"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="pl-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </SelectField>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-fixed">
                Fixed Compensation (₹ INR Annual)
              </label>
              <input
                id="upload-fixed"
                type="number"
                required
                min="1"
                step="1000"
                value={ctcFixed}
                onChange={(e) => setCtcFixed(e.target.value)}
                placeholder="e.g. 1500000"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-variable">
                Variable Compensation (₹ INR Annual)
              </label>
              <input
                id="upload-variable"
                type="number"
                min="0"
                step="1000"
                value={ctcVariable}
                onChange={(e) => setCtcVariable(e.target.value)}
                placeholder="e.g. 200000"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700" htmlFor="upload-date">
                Joining Date
              </label>
              <input
                id="upload-date"
                type="date"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Drag-and-Drop Private File Dropzone */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">
              Offer Document (Accepted by backend: PDF, PNG, JPG · Max 5MB)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${
                isDragging
                  ? "border-blue-500 bg-blue-50/70"
                  : "border-slate-300 bg-slate-50/60 hover:border-blue-400"
              }`}
            >
              <input
                type="file"
                id="docUploadInput"
                accept=".pdf,image/png,image/jpeg"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="docUploadInput" className="cursor-pointer space-y-3 block">
                <UploadDropzoneVisual3D />
                <div className="space-y-1">
                  <span className="block text-sm font-semibold text-slate-800">
                    {file ? file.name : "Drag & drop your offer letter, or click to browse"}
                  </span>
                  <span className="block text-xs text-slate-500">
                    Stored privately without permanent public links. SHA-256 hash screens for duplicates.
                  </span>
                </div>
              </label>
            </div>

            {file && (
              <div className="flex items-center justify-between bg-blue-50 border border-blue-200 text-blue-800 text-xs px-3.5 py-2.5 rounded-xl">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="font-semibold truncate">{file.name}</span>
                  <span className="text-[11px] text-blue-600 shrink-0">
                    ({(file.size / 1024).toFixed(0)} KB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-[11px] font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700" htmlFor="upload-notes">
              Additional Notes (Optional local reference — not stored in backend offer table)
            </label>
            <textarea
              id="upload-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional personal notes regarding bonus terms or revision version..."
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-semibold text-blue-600">
                <span>Computing SHA-256 fingerprint &amp; storing privately...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-sm transition disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            <span>{loading ? "Uploading offer..." : "Review & Submit Offer"}</span>
          </button>
        </form>
      </div>

      <ConfirmationDialog
        open={confirmOpen}
        title="Confirm Offer Submission"
        message={`Submit ${roleTitle} offer for ${selectedOrg?.name || "selected company"}? Your document (${file?.name}) will be fingerprinted via SHA-256 and placed into private vault storage for HR verification.`}
        confirmLabel="Confirm & Upload"
        onConfirm={executeUpload}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
