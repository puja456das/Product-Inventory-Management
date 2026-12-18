import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Package, Plus, SlidersHorizontal } from "lucide-react";
import ProductTable from "../components/ProductTable";
import SearchBar from "../components/SearchBar";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";
import { productService } from "../services/productService";
import { normalizeList } from "../utils/format";
import { getErrorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
import { categoryService } from "../services/categoryService";
export default function Products() {
 const [products,setProducts]=useState([]);const [search,setSearch]=useState("");const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [selected,setSelected]=useState(null);const [busy,setBusy]=useState(false);
 const [categoryMap,setCategoryMap]=useState({});
 const [categories,setCategories]=useState([]);
 const [categoryFilter,setCategoryFilter]=useState("");
 const load=async()=>{try{setError("");const [productsResult,categoriesResult]=await Promise.all([productService.getAll(),categoryService.getAll()]);setProducts(normalizeList(productsResult.data));const categoryList=normalizeList(categoriesResult.data);setCategories(categoryList);const map={};categoryList.forEach(category=>{map[category.id||category._id]=category.name;});setCategoryMap(map);}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const filtered=useMemo(()=>products.filter(p=>{
   const categoryName=p.category?.name||p.categoryName||categoryMap[p.categoryId]||p.category||"";
   const matchesSearch=`${p.name} ${p.sku} ${categoryName}`.toLowerCase().includes(search.trim().toLowerCase());
   return matchesSearch && (!categoryFilter || String(p.categoryId||p.category?.id||p.category?._id)===String(categoryFilter));
 }),[products,search,categoryFilter,categoryMap]);
 const remove=async()=>{if(!selected)return;setBusy(true);try{await productService.remove(selected.id||selected._id);setProducts(x=>x.filter(p=>(p.id||p._id)!==(selected.id||selected._id)));setSelected(null);}catch(e){setError(getErrorMessage(e));}finally{setBusy(false);}};
 const exportCsv=()=>{const rows=[["Name","SKU","Category","Price","Quantity"],...filtered.map(p=>[p.name,p.sku,p.category?.name||p.categoryName||p.category,p.price,p.quantity??p.stock])];const csv=rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="products.csv";a.click();URL.revokeObjectURL(a.href);};
 if(loading)return <Loader label="Loading products..."/>;
 return <div className="space-y-6"> <PageHeader accent="violet" icon={Package} eyebrow="Catalogue" title="Products" description="Manage product details, pricing and stock availability." action={<Link to="/products/new" className="btn-primary"><Plus size={17}/>Add product</Link>}/>{error&&<div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error} <button onClick={load} className="ml-2 font-bold underline">Retry</button></div>}<div className="card overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">  <div className="flex flex-1 flex-col gap-2 sm:flex-row"><SearchBar value={search} onChange={setSearch} placeholder="Enter product name..." label="Product name"/><label className="sr-only" htmlFor="category-filter">Filter by category</label><select id="category-filter" value={categoryFilter} onChange={(event)=>setCategoryFilter(event.target.value)} className="input sm:w-52"><option value="">All categories</option>{categories.map(category=>{const id=category.id||category._id;return <option key={id} value={id}>{category.name}</option>;})}</select><span className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-500 md:inline-flex"><SlidersHorizontal size={14}/>{filtered.length} results</span></div><button onClick={exportCsv} className="btn-secondary"><Download size={16}/>Export CSV</button> </div><ProductTable products={filtered} categoryMap={categoryMap} onDelete={setSelected}/></div><ConfirmDialog open={!!selected} title="Delete product?" message={`This will permanently delete ${selected?.name || "this product"}.`} onCancel={()=>setSelected(null)} onConfirm={remove}/>{busy&&<div className="text-center text-xs text-slate-400">Deleting product...</div>}</div>;
}
