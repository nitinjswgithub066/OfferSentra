import React from "react";
import { LucideIcon, Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  illustration?: React.ReactNode;
  action?: React.ReactNode;
}

export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  illustration,
  action,
}: EmptyStateProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 text-center space-y-4">
      {illustration ? (
        <div className="mx-auto flex justify-center">{illustration}</div>
      ) : (
        <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div className="space-y-1 max-w-md mx-auto">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      {action && <div className="pt-1 flex justify-center">{action}</div>}
    </div>
  );
}
