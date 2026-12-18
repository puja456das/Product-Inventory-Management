import { useEffect, useState } from "react";

export default function CategoryForm({ initialData = null, onSubmit, onCancel, submitting }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("ACTIVE");

  useEffect(() => {
    setName(initialData?.name || "");
    setDescription(initialData?.description || "");
    setStatus(initialData?.status || "ACTIVE");
  }, [initialData]);

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit({ name, description, status }); }} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium">Category name *<input className="input" required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Electronics"/></label>
      <label className="block space-y-2 text-sm font-medium">Description<textarea className="input" rows="3" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional description"/></label>
      <label className="block space-y-2 text-sm font-medium">Status<select className="input" value={status} onChange={(event) => setStatus(event.target.value)}><option value="ACTIVE">ACTIVE</option><option value="INACTIVE">INACTIVE</option></select></label>
      <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button><button type="submit" disabled={submitting} className="btn-primary">{submitting ? "Saving..." : initialData ? "Save changes" : "Add category"}</button></div>
    </form>
  );
}
