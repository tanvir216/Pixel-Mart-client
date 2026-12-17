"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, X } from "lucide-react";
import { uploadToImgbb } from "@/lib/utils";

/** Image link input with optional imgbb upload and preview + remove. */
export default function ImageField({ label, value, onChange, placeholder = "https://example.com/image.jpg", required = false }) {
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="pm-label">{label}{required ? " *" : ""}</label>
      <div className="flex gap-2">
        <input
          className="pm-input"
          placeholder={placeholder}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="pm-btn pm-btn-outline shrink-0 cursor-pointer !px-4">
          <ImagePlus size={18} /> {uploading ? "..." : "Upload"}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      </div>
      {value && (
        <div className="relative mt-3 w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="h-28 w-44 rounded-xl border border-violet-100 object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-rose-500 text-white shadow"
            aria-label="Remove image"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
