export default function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="space-y-4 py-6" role="status" aria-live="polite">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        <div className="h-24 rounded-xl bg-slate-200/70" />
        <div className="h-24 rounded-xl bg-slate-200/70" />
        <div className="h-24 rounded-xl bg-slate-200/70" />
        <div className="h-24 rounded-xl bg-slate-200/70" />
      </div>
      <div className="h-56 rounded-xl bg-slate-200/60 animate-pulse" />
      <p className="text-center text-xs text-slate-400">{label}</p>
    </div>
  );
}
