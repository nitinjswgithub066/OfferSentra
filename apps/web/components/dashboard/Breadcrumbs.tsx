"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CANDIDATE_ROUTE_LABELS } from "@/lib/candidateNav";

export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length <= 1) return null;

  const crumbs: Array<{ href: string; label: string; isLast: boolean }> = [];

  // Always start with Candidate Dashboard root
  crumbs.push({
    href: "/candidate/dashboard",
    label: "Candidate",
    isLast: pathname === "/candidate/dashboard",
  });

  if (pathname !== "/candidate/dashboard") {
    let acc = "";
    for (let i = 0; i < segments.length; i++) {
      acc += `/${segments[i]}`;
      if (acc === "/candidate") continue;

      const label =
        CANDIDATE_ROUTE_LABELS[acc] ||
        (segments[i].length > 16 ? `${segments[i].slice(0, 12)}...` : segments[i]);

      crumbs.push({
        href: acc,
        label,
        isLast: i === segments.length - 1,
      });
    }
  }

  return (
    <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
      {crumbs.map((c, idx) => (
        <span key={c.href} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
          {c.isLast ? (
            <span className="font-semibold text-slate-900">{c.label}</span>
          ) : (
            <Link href={c.href} className="hover:text-blue-600 transition">
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
