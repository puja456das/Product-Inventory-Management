import { PackageSearch } from "lucide-react";
export default function EmptyState({ title = "Nothing here yet", description = "Try changing your filters or add a new item." }) {
  return <div className="flex flex-col items-center justify-center px-6 py-16 text-center"><div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-600"><PackageSearch size={28}/></div><h3 className="font-semibold text-slate-800">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p></div>;
}
