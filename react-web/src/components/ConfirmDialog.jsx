import { AlertTriangle } from "lucide-react";
export default function ConfirmDialog({ open, title = "Are you sure?", message, onCancel, onConfirm }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-4 inline-flex rounded-xl bg-rose-50 p-3 text-rose-600"><AlertTriangle/></div><h3 className="text-lg font-bold">{title}</h3><p className="mt-2 text-sm text-slate-500">{message}</p><div className="mt-6 flex justify-end gap-3"><button className="btn-secondary" onClick={onCancel}>Cancel</button><button className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700" onClick={onConfirm}>Delete</button></div></div></div>;
}
