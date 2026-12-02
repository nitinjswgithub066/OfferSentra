import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MainShell from "@/components/MainShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OfferSentra — Recruitment Offer Verification & Privacy Platform",
    template: "%s | OfferSentra",
  },
  description:
    "Verify recruitment offers with candidate-controlled consent, SHA-256 duplicate screening, tamper-evident audit trails, and zero-PII market transparency.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col bg-[#070B14] text-slate-100">
        <Navbar />
        <MainShell>{children}</MainShell>
        <Footer />
      </body>
    </html>
  );
}
