export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4 shadow-panel">
      <p className="text-sm text-steel">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{note}</p>
    </div>
  );
}
