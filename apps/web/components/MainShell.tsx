"use client";

import { usePathname } from "next/navigation";

const DARK_MARKETING_ROUTES = new Set(["/", "/about", "/contact", "/faq", "/privacy", "/terms"]);
const AUTH_ROUTES = new Set(["/login", "/signup", "/register"]);

export default function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/candidate")) {
    return <div className="flex-1 w-full bg-slate-50 text-slate-900">{children}</div>;
  }

  if (AUTH_ROUTES.has(pathname)) {
    return <main className="flex-1 w-full bg-white text-slate-900">{children}</main>;
  }

  if (DARK_MARKETING_ROUTES.has(pathname)) {
    return <main className="flex-1 w-full bg-[#070B14] text-slate-100">{children}</main>;
  }

  return (
    <main className="flex-1 w-full bg-slate-50 text-slate-900">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</div>
    </main>
  );
}
