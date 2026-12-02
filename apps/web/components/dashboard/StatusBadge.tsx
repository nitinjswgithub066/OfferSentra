import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ShieldAlert,
  Ban,
  Shield,
  Info,
} from "lucide-react";

type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  purple: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export function mapStatusMeta(status: string): {
  label: string;
  variant: BadgeVariant;
  icon: typeof CheckCircle2;
} {
  switch (status) {
    case "VERIFIED":
    case "Verified":
    case "JOINED":
    case "ACCEPTED":
    case "Resolved":
    case "APPROVED":
      return {
        label: status === "VERIFIED" ? "Verified" : status,
        variant: "success",
        icon: CheckCircle2,
      };
    case "PENDING":
    case "Submitted":
      return {
        label: status === "PENDING" ? "Submitted" : status,
        variant: "warning",
        icon: Clock,
      };
    case "UNDER_REVIEW":
    case "In Progress":
    case "Assigned":
    case "SUBMITTED":
      return {
        label: status === "UNDER_REVIEW" ? "Under Review" : status,
        variant: "info",
        icon: Info,
      };
    case "Waiting for Candidate":
    case "Requires Information":
      return { label: status, variant: "purple", icon: AlertCircle };
    case "REJECTED":
    case "Rejected":
    case "DECLINED":
    case "WITHDRAWN":
    case "EXPIRED":
    case "Escalated":
    case "Restricted":
      return {
        label:
          status === "REJECTED"
            ? "Rejected"
            : status === "EXPIRED"
            ? "Expired"
            : status,
        variant: "danger",
        icon: status === "Restricted" ? Ban : XCircle,
      };
    case "Current":
      return { label: "Current Session", variant: "success", icon: Shield };
    case "Active":
      return { label: "Active", variant: "info", icon: Shield };
    case "Revoked":
    case "Closed":
      return { label: status, variant: "neutral", icon: ShieldAlert };
    case "Open":
    case "OFFERED":
      return {
        label: status === "OFFERED" ? "Offered" : "Open",
        variant: "info",
        icon: Clock,
      };
    default:
      return { label: status, variant: "neutral", icon: Info };
  }
}

export default function StatusBadge({
  status,
  customLabel,
}: {
  status: string;
  customLabel?: string;
}) {
  const meta = mapStatusMeta(status);
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${VARIANT_STYLES[meta.variant]}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{customLabel || meta.label}</span>
    </span>
  );
}
