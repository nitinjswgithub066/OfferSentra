"use client";

import { usePathname } from "next/navigation";

const DARK_MARKETING_ROUTES = new Set(["/", "/about", "/contact", "/faq", "/privacy", "/terms"]);

export default function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDarkPage = DARK_MARKETING_ROUTES.has(pathname);

  if (isDarkPage) {
    return <main className="flex-1 w-full bg-[#070B14] text-slate-100">{children}</main>;
  }

  return (
    <main className="flex-1 w-full bg-slate-50 text-slate-900">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</div>
    </main>
  );
}
