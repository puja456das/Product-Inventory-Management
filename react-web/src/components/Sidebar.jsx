import { Boxes, LayoutDashboard, Package, Tags, Warehouse, LogOut, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext";

const links = [
  { to:"/", label:"Dashboard", icon:LayoutDashboard, end:true, color:"text-sky-300" },
  { to:"/products", label:"Products", icon:Package, color:"text-violet-300" },
  { to:"/categories", label:"Categories", icon:Tags, color:"text-amber-300" },
  { to:"/inventory", label:"Inventory", icon:Warehouse, color:"text-emerald-300" }
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useApp();
  return (
    <>
      <div className={`fixed inset-0 z-30 bg-slate-950/55 backdrop-blur-sm lg:hidden ${open?"block":"hidden"}`} onClick={onClose}/>
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col overflow-hidden border-r border-indigo-300/10 bg-[linear-gradient(180deg,#172554_0%,#111827_58%,#0f172a_100%)] text-white shadow-2xl transition-transform duration-300 lg:static lg:w-64 lg:translate-x-0 ${open?"translate-x-0":"-translate-x-full"}`}>
        <div className="relative flex h-[76px] items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-600 shadow-lg shadow-indigo-950/50"><Boxes size={21}/></div>
            <div><p className="text-lg font-bold leading-none tracking-tight">Stock<span className="text-indigo-300">Pilot</span></p><p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-indigo-200/60">Inventory</p></div>
          </div>
          <button aria-label="Close navigation" onClick={onClose} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"><X size={19}/></button>
        </div>

        <div className="px-3 pt-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Workspace</p>
          <nav className="space-y-2">
            {links.map(({to,label,icon:Icon,end,color}) => (
              <NavLink key={to} to={to} end={end} onClick={onClose}
                className={({isActive}) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${isActive ? "bg-white text-slate-950 shadow-lg shadow-slate-950/30" : "text-slate-300 hover:bg-white/8 hover:text-white"}`}>
                {({isActive}) => (
                  <>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${isActive ? "bg-indigo-50 text-indigo-600" : "bg-white/5 text-slate-300 group-hover:bg-white/10"}`}>
                      <Icon size={18}/>
                    </span>
                    <span className="flex-1">{label}</span>
                    {isActive ? <span className="h-2 w-2 rounded-full bg-indigo-500"/> : <span className={`h-1.5 w-1.5 rounded-full opacity-70 ${color}`}/>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="mb-4 overflow-hidden rounded-2xl border border-indigo-300/15 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 p-4">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-400/20 text-indigo-200"><Boxes size={17}/></div>
            <p className="text-sm font-semibold">Inventory workspace</p>
            <p className="mt-1 text-xs leading-5 text-slate-300">Manage products and stock from one place.</p>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5"><LogOut size={18}/></span>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
