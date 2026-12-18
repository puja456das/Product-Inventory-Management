import { Search, X } from "lucide-react";
export default function SearchBar({ value, onChange, placeholder = "Search...", label }) {
  if (label) {
    return (
      <div className="flex w-full items-center gap-2 sm:max-w-md">
        <div className="flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-600">
          <Search size={17} className="text-indigo-500"/>
          <span>{label}</span>
        </div>
        <div className="relative flex-1">
          <input className="input pr-9" value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder}/>
          {value && <button type="button" onClick={()=>onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={15}/></button>}
        </div>
      </div>
    );
  }
  return <div className="relative w-full sm:max-w-xs"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="input pl-9 pr-9" value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder}/>{value && <button onClick={()=>onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={15}/></button>}</div>;
}
