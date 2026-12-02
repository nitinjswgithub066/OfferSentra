import CandidateDashboardLayout from "@/components/dashboard/CandidateDashboardLayout";

export default function CandidateRootLayout({ children }: { children: React.ReactNode }) {
  return <CandidateDashboardLayout>{children}</CandidateDashboardLayout>;
}
