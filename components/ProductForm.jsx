"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Save, Plus, Trash2, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { FILE_TYPES } from "@/lib/utils";
import ImageField from "./ImageField";
import { Spinner } from "./ui";

const EMPTY = {
  name: "",
  category: "",
  shortDescription: "",
  description: "",
  thumbnail: "",
  previewImages: [""],
  fileKey: "",
  price: "",
  discountPrice: "",
  tags: "",
  fileType: "ZIP",
  fileSize: "",
};

export default function ProductForm({ productId = null }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/categories", { auth: false })
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!productId) return;
    apiFetch(`/api/products/${productId}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name || "",
          category: p.category || "",
          shortDescription: p.shortDescription || "",
          description: p.description || "",
          thumbnail: p.thumbnail || "",
          previewImages: p.previewImages?.length ? p.previewImages : [""],
          fileKey: p.fileKey || "",
          price: p.price ?? "",
          discountPrice: p.discountPrice || "",
          tags: (p.tags || []).join(", "),
          fileType: p.fileType || "ZIP",
          fileSize: p.fileSize || "",
        });
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <Spinner label="Loading product..." />;

  async function handleSubmit(e) {
    e.preventDefault();
    const required = ["name", "category", "shortDescription", "description", "thumbnail", "fileKey", "price", "fileType", "fileSize"];
    for (const field of required) {
      if (!String(form[field]).trim()) {
        toast.error(`Please fill in: ${field.replace(/([A-Z])/g, " $1").toLowerCase()}`);
        return;
      }
    }
    if (Number(form.price) <= 0) return toast.error("Price must be greater than 0.");
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) {
      return toast.error("Discount price must be lower than the regular price.");
    }

    const body = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
      previewImages: form.previewImages.filter((img) => img.trim()),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };

    setSaving(true);
    try {
      if (productId) {
        const res = await apiFetch(`/api/products/${productId}`, { method: "PUT", body });
        toast.success(
          res.data.status === "pending"
            ? "Product updated and sent back for admin re-approval."
            : "Product updated successfully."
        );
      } else {
        await apiFetch("/api/products", { method: "POST", body });
        toast.success("Product submitted! It will go live after admin approval.");
      }
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <form onSubmit={handleSubmit} className="pm-card space-y-6 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="pm-label" htmlFor="p-name">Product name *</label>
          <input id="p-name" className="pm-input" placeholder="e.g. NovaAdmin — React Dashboard Template" value={form.name} onChange={set("name")} required />
        </div>
        <div>
          <label className="pm-label" htmlFor="p-category">Category *</label>
          <select id="p-category" className="pm-input" value={form.category} onChange={set("category")} required>
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="pm-label" htmlFor="p-short">Short description *</label>
        <textarea id="p-short" className="pm-input min-h-20" placeholder="One or two sentences shown on cards and search results." value={form.shortDescription} onChange={set("shortDescription")} required />
      </div>
      <div>
        <label className="pm-label" htmlFor="p-desc">Full description *</label>
        <textarea id="p-desc" className="pm-input min-h-40" placeholder="Features, what's included, requirements, licence terms..." value={form.description} onChange={set("description")} required />
      </div>

      <ImageField label="Thumbnail image" required value={form.thumbnail} onChange={(thumbnail) => setForm({ ...form, thumbnail })} />

      <div>
        <span className="pm-label">Preview images</span>
        <div className="space-y-4">
          {form.previewImages.map((img, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="flex-1">
                <ImageField
                  label={`Preview ${i + 1}`}
                  value={img}
                  onChange={(value) => {
                    const next = [...form.previewImages];
                    next[i] = value;
                    setForm({ ...form, previewImages: next });
                  }}
                />
              </div>
              {form.previewImages.length > 1 && (
                <button
                  type="button"
                  className="pm-btn pm-btn-ghost mt-7 !px-3 text-rose-500"
                  onClick={() => setForm({ ...form, previewImages: form.previewImages.filter((_, idx) => idx !== i) })}
                  aria-label="Remove preview image"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="pm-btn pm-btn-outline mt-4 !py-2.5 text-sm"
          onClick={() => setForm({ ...form, previewImages: [...form.previewImages, ""] })}
        >
          <Plus size={16} /> Add Preview Image
        </button>
      </div>

      <div className="rounded-2xl bg-violet-50 p-5">
        <label className="pm-label" htmlFor="p-file">Digital product file (private link or storage key) *</label>
        <input
          id="p-file"
          className="pm-input"
          placeholder="https://your-private-storage.example/product.zip  or  storage key"
          value={form.fileKey}
          onChange={set("fileKey")}
          required
        />
        <p className="mt-2 flex items-start gap-2 text-sm text-violet-900/80">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          This is stored privately in MongoDB and never shown publicly. Only buyers with a
          verified paid order receive the download.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="pm-label" htmlFor="p-price">Regular price (USD) *</label>
          <input id="p-price" type="number" min="0" step="0.01" className="pm-input" placeholder="49" value={form.price} onChange={set("price")} required />
        </div>
        <div>
          <label className="pm-label" htmlFor="p-discount">Discount price (USD)</label>
          <input id="p-discount" type="number" min="0" step="0.01" className="pm-input" placeholder="Optional" value={form.discountPrice} onChange={set("discountPrice")} />
        </div>
        <div>
          <label className="pm-label" htmlFor="p-filetype">File type *</label>
          <select id="p-filetype" className="pm-input" value={form.fileType} onChange={set("fileType")}>
            {FILE_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="pm-label" htmlFor="p-filesize">File size *</label>
          <input id="p-filesize" className="pm-input" placeholder="e.g. 48 MB" value={form.fileSize} onChange={set("fileSize")} required />
        </div>
      </div>

      <div>
        <label className="pm-label" htmlFor="p-tags">Tags (comma separated)</label>
        <input id="p-tags" className="pm-input" placeholder="react, dashboard, admin, tailwind" value={form.tags} onChange={set("tags")} />
      </div>

      <div className="flex flex-wrap gap-3 border-t border-violet-50 pt-6">
        <button type="submit" disabled={saving} className="pm-btn pm-btn-primary !px-7 !py-3">
          <Save size={17} /> {saving ? "Saving..." : productId ? "Update Product" : "Submit for Approval"}
        </button>
        <button type="button" className="pm-btn pm-btn-outline !px-7 !py-3" onClick={() => router.push("/dashboard/seller/products")}>
          Cancel
        </button>
      </div>
      {!productId && (
        <p className="text-sm text-slate-500">
          New products are saved with <strong>Pending</strong> status and go live only after admin approval.
        </p>
      )}
    </form>
  );
}
