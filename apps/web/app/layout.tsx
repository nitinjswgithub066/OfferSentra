import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "OfferSentra — Recruitment Offer Verification & Privacy Platform",
  description: "Secure, consensual offer letter verification and fraud prevention for candidates and enterprises.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>
            OfferSentra © 2026 · PromptWars 2026 Hackathon · Secure recruitment verification, consent gates & audit trails.
          </p>
        </footer>
      </body>
    </html>
  );
}
