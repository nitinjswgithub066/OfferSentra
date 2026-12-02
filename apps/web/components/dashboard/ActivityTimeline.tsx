import { CheckCircle2, Clock, AlertTriangle, XCircle, FileUp, Shield } from "lucide-react";

export interface TimelineEntry {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor?: string;
  actionType?: string;
}

export default function ActivityTimeline({ items }: { items: TimelineEntry[] }) {
  if (items.length === 0) {
    return (
      <p className="text-xs text-slate-400 py-4 text-center">
        No recorded timeline events yet.
      </p>
    );
  }

  const getIcon = (actionType?: string) => {
    switch (actionType) {
      case "VERIFIED":
        return { Icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600 border-emerald-200" };
      case "REJECTED":
        return { Icon: XCircle, color: "bg-rose-50 text-rose-600 border-rose-200" };
      case "DUPLICATE_FLAGGED":
        return { Icon: AlertTriangle, color: "bg-amber-50 text-amber-600 border-amber-200" };
      case "SUBMITTED":
        return { Icon: FileUp, color: "bg-blue-50 text-blue-600 border-blue-200" };
      case "CONSENT":
      case "SECURITY":
        return { Icon: Shield, color: "bg-indigo-50 text-indigo-600 border-indigo-200" };
      default:
        return { Icon: Clock, color: "bg-slate-100 text-slate-600 border-slate-200" };
    }
  };

  return (
    <ol className="relative space-y-4 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
      {items.map((item) => {
        const { Icon, color } = getIcon(item.actionType);
        return (
          <li key={item.id} className="relative pl-10">
            <span
              className={`absolute left-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-full border ${color}`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">{item.title}</p>
                <span className="text-[10px] text-slate-400">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-600">{item.description}</p>
              {item.actor && (
                <p className="text-[10px] font-medium text-slate-400">Actor: {item.actor}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
