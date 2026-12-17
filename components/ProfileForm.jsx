"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Save, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "./Providers";
import { Avatar, RoleBadge, StatusBadge, Spinner } from "./ui";
import ImageField from "./ImageField";

export default function ProfileForm({ role }) {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && !form) {
      setForm({
        name: user.name || "",
        image: user.image || "",
        phone: user.phone || "",
        bio: user.bio || "",
        storeName: user.storeName || "",
        storeDescription: user.storeDescription || "",
      });
    }
  }, [user, form]);

  if (!user || !form) return <Spinner label="Loading profile..." />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required.");
    setSaving(true);
    try {
      await apiFetch("/api/users/me", { method: "PUT", body: form });
      toast.success("Profile updated successfully.");
      refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="pm-card h-fit p-6 text-center">
        <div className="flex justify-center">
          <Avatar src={form.image || user.image} name={user.name} size="h-28 w-28" />
        </div>
        <h2 className="pm-heading mt-4 text-xl font-bold">{user.name}</h2>
        <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
        <div className="mt-4 flex justify-center gap-2">
          <RoleBadge role={user.role} />
          <StatusBadge status={user.status || "active"} />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-slate-500">
          Role and account status are managed by the admin and cannot be edited here.
        </p>
        {role === "seller" && (
          <Link href={`/sellers/${user._id}`} className="pm-btn pm-btn-outline mt-5 w-full">
            <ExternalLink size={16} /> View Public Store
          </Link>
        )}
      </div>

      <form onSubmit={handleSubmit} className="pm-card space-y-5 p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="pm-label" htmlFor="profile-name">Name *</label>
            <input id="profile-name" className="pm-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="pm-label" htmlFor="profile-email">Email</label>
            <input id="profile-email" className="pm-input bg-slate-50" value={user.email} disabled />
          </div>
        </div>
        <ImageField label="Profile image" value={form.image} onChange={(image) => setForm({ ...form, image })} />
        <div>
          <label className="pm-label" htmlFor="profile-phone">Phone</label>
          <input id="profile-phone" className="pm-input" placeholder="+880..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div>
          <label className="pm-label" htmlFor="profile-bio">Bio</label>
          <textarea id="profile-bio" className="pm-input min-h-24" placeholder="Tell buyers a little about yourself..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
        {role === "seller" && (
          <>
            <div>
              <label className="pm-label" htmlFor="store-name">Store name</label>
              <input id="store-name" className="pm-input" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
            </div>
            <div>
              <label className="pm-label" htmlFor="store-description">Store description</label>
              <textarea id="store-description" className="pm-input min-h-24" value={form.storeDescription} onChange={(e) => setForm({ ...form, storeDescription: e.target.value })} />
            </div>
          </>
        )}
        <button type="submit" disabled={saving} className="pm-btn pm-btn-primary !px-7 !py-3">
          <Save size={17} /> {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
