import { useEffect, useState } from "react";

export default function ProductForm({ initialData = {}, categories = [], onSubmit, submitting = false }) {
  const [form, setForm] = useState({ name:"", sku:"", description:"", categoryId:"", price:"", quantity:"", reorderLevel:"10", image:"", status:"ACTIVE", ...initialData });

  useEffect(() => {
    setForm({ name:"", sku:"", description:"", categoryId:"", price:"", quantity:"", reorderLevel:"10", image:"", status:"ACTIVE", ...initialData, status: initialData.status || "ACTIVE" });
  }, [initialData]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const chooseImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, image: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const submit = (event) => {
    event.preventDefault();
    onSubmit({ ...form, price:Number(form.price), quantity:Number(form.quantity), reorderLevel:Number(form.reorderLevel) });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-700">Product name *<input required name="name" value={form.name} onChange={change} className="input" placeholder="e.g. Wireless Headphones"/></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">SKU *<input required name="sku" value={form.sku} onChange={change} className="input" placeholder="e.g. WH-1001"/></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">Category<select name="categoryId" value={form.categoryId} onChange={change} className="input"><option value="">Select category</option>{categories.map((category)=><option key={category.id||category._id} value={category.id||category._id}>{category.name}</option>)}</select></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">Selling price (₹) *<input required min="0" step="0.01" type="number" name="price" value={form.price} onChange={change} className="input" placeholder="0.00"/></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">Available quantity *<input required min="0" type="number" name="quantity" value={form.quantity} onChange={change} className="input" placeholder="0"/></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">Low-stock alert at<input min="0" type="number" name="reorderLevel" value={form.reorderLevel} onChange={change} className="input"/></label>
          <label className="space-y-2 text-sm font-medium text-slate-700">Product status<select name="status" value={form.status} onChange={change} className="input"><option value="ACTIVE">ACTIVE</option><option value="INACTIVE">INACTIVE</option></select></label>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Product image</p>
          <label className="flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            {form.image ? <img src={form.image} alt="Product preview" className="h-full w-full object-cover"/> : <span className="px-4 text-center text-xs text-slate-500">Choose image</span>}
            <input type="file" accept="image/*" onChange={chooseImage} className="hidden"/>
          </label>
        </div>
      </div>
      <label className="block space-y-2 text-sm font-medium text-slate-700">Description<textarea name="description" rows="4" value={form.description} onChange={change} className="input" placeholder="Write a short product description..."/></label>
      <div className="flex justify-end border-t border-slate-100 pt-5"><button disabled={submitting} className="btn-primary">{submitting?"Saving...":"Save product"}</button></div>
    </form>
  );
}
