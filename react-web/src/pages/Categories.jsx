import { useEffect, useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import CategoryForm from "../components/CategoryForm";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { categoryService } from "../services/categoryService";
import { normalizeList } from "../utils/format";
import { getErrorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
export default function Categories() {
 const [items,setItems]=useState([]);const [loading,setLoading]=useState(true);const [show,setShow]=useState(false);const [editing,setEditing]=useState(null);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [selected,setSelected]=useState(null);
 const load=async()=>{try{const r=await categoryService.getAll();setItems(normalizeList(r.data));}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const add=async(data)=>{setBusy(true);setError("");try{const r=await categoryService.create(data);const created=r.data.category||r.data;setItems(x=>[...x,created]);setShow(false);}catch(e){setError(getErrorMessage(e));}finally{setBusy(false);}};
 const saveEdit=async(data)=>{if(!editing)return;setBusy(true);setError("");try{const r=await categoryService.update(editing.id||editing._id,data);const updated=r.data.category||r.data||{...editing,...data};setItems(x=>x.map(c=>(c.id||c._id)===(editing.id||editing._id)?updated:c));setEditing(null);}catch(e){setError(getErrorMessage(e));}finally{setBusy(false);}};
 const remove=async()=>{setBusy(true);try{await categoryService.remove(selected.id||selected._id);setItems(x=>x.filter(c=>(c.id||c._id)!==(selected.id||selected._id)));setSelected(null);}catch(e){setError(getErrorMessage(e));}finally{setBusy(false);}};
 if(loading)return <Loader/>;
 return <div className="space-y-6"> <PageHeader accent="amber" icon={Tags} eyebrow="Organize catalogue" title="Categories" description="Group your products into easy-to-manage categories." action={<button onClick={()=>setShow(!show)} className="btn-primary"><Plus size={17}/>Add category</button>}/>{error&&<div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>} {(show||editing)&&<div className="card max-w-xl p-6"><h2 className="mb-5 font-bold">{editing?"Edit category":"Create category"}</h2><CategoryForm initialData={editing} onSubmit={editing?saveEdit:add} onCancel={()=>{setShow(false);setEditing(null);}} submitting={busy}/></div>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.length?items.map(c=><div key={c.id||c._id} className="card p-5"> <div className="flex items-start justify-between"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><Tags/></div><div className="flex gap-1"><button aria-label={`Edit ${c.name}`} onClick={()=>{setEditing(c);setShow(false);}} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={17}/></button><button onClick={()=>setSelected(c)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={17}/></button></div></div><h3 className="mt-4 font-bold text-slate-800">{c.name}</h3><p className="mt-1 min-h-10 text-sm text-slate-500">{c.description||"No description provided."}</p><p className="mt-4 text-xs font-medium text-slate-400">{c.productCount??0} products</p></div>):<div className="card col-span-full"><EmptyState title="No categories yet" description="Create categories to organize your products."/></div>}</div><ConfirmDialog open={!!selected} title="Delete category?" message={`Delete category ${selected?.name}? Products assigned to it may need reassignment.`} onCancel={()=>setSelected(null)} onConfirm={remove}/></div>;
}
