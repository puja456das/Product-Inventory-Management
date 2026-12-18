export default function StatusBadge({ status }) {
  const styles = { "In stock":"bg-emerald-50 text-emerald-700", "Low stock":"bg-amber-50 text-amber-700", "Out of stock":"bg-rose-50 text-rose-700", Active:"bg-emerald-50 text-emerald-700", Inactive:"bg-slate-100 text-slate-600" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-600"}`}>{status || "Unknown"}</span>;
}
