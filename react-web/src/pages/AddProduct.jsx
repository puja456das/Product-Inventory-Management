import { useEffect, useState } from "react";
import { ArrowLeft, PackagePlus } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductForm from "../components/ProductForm";
import Loader from "../components/Loader";
import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import { normalizeList } from "../utils/format";
import { getErrorMessage } from "../services/api";
import PageHeader from "../components/PageHeader";
export default function AddProduct() {
 const {id}=useParams();const edit=Boolean(id);const navigate=useNavigate();const [categories,setCategories]=useState([]);const [initialData,setInitialData]=useState(null);const [loading,setLoading]=useState(edit);const [submitting,setSubmitting]=useState(false);const [error,setError]=useState("");
 useEffect(()=>{(async()=>{try{const c=await categoryService.getAll();setCategories(normalizeList(c.data));if(edit){const p=await productService.getById(id);const d=p.data.product||p.data;setInitialData({...d,categoryId:d.categoryId||d.category?.id||d.category?._id||""});}}catch(e){setError(getErrorMessage(e));}finally{setLoading(false);}})();},[id]);
 const submit=async(data)=>{setSubmitting(true);setError("");try{if(edit)await productService.update(id,data);else await productService.create(data);navigate("/products");}catch(e){setError(getErrorMessage(e));}finally{setSubmitting(false);}};
 if(loading)return <Loader/>;
 return <div className="mx-auto max-w-4xl space-y-6"><Link to="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={16}/>Back to products</Link> <PageHeader accent="rose" icon={PackagePlus} eyebrow="Product catalogue" title={edit?"Edit product":"Add new product"} description={edit?"Update product information and stock details.":"Enter the product details to add it to your inventory."}/>{error&&<div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}<div className="card p-5 md:p-8"><ProductForm initialData={initialData||{}} categories={categories} onSubmit={submit} submitting={submitting}/></div></div>;
}
