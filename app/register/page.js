"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { Eye, EyeOff, UserPlus, ImagePlus } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { validatePassword, uploadToImgbb } from "@/lib/utils";
import AuthShell, { GoogleButton, AuthDivider } from "@/components/AuthShell";
import { Spinner } from "@/components/ui";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callback") || "";
  const callback = rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "";
  const [form, setForm] = useState({ name: "", email: "", image: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success("Profile photo uploaded.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Please enter your name.");
    if (!form.email.trim()) return toast.error("Please enter your email address.");
    const passwordError = validatePassword(form.password);
    if (passwordError) return toast.error(passwordError);
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match.");

    setLoading(true);
    try {
      // New users always receive the Buyer role (enforced server-side).
      const { error } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.image.trim() || undefined,
      });
      if (error) throw new Error(error.message || "Registration failed. Please try again.");
      clearTokenCache();
      await Swal.fire({
        icon: "success",
        title: "Welcome to PixelMart!",
        text: "Your buyer account is ready. Explore products or apply to become a seller anytime.",
        confirmButtonColor: "#6d28d9",
      });
      router.push(callback || "/dashboard/buyer");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: callback || "/dashboard",
      });
      if (error) throw new Error(error.message || "Google login is not configured yet.");
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register as a buyer in seconds. You can apply to become a seller later."
      footer={
        <>
          Already have an account?{" "}
          <Link href={`/login${callback ? `?callback=${encodeURIComponent(callback)}` : ""}`} className="font-semibold text-violet-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="pm-label" htmlFor="name">Full name</label>
          <input
            id="name"
            className="pm-input"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="pm-label" htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            className="pm-input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="pm-label" htmlFor="image">Profile photo (image link or upload)</label>
          <div className="flex gap-2">
            <input
              id="image"
              className="pm-input"
              placeholder="https://example.com/your-photo.jpg"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
            <label className="pm-btn pm-btn-outline shrink-0 cursor-pointer !px-4">
              <ImagePlus size={18} /> {uploading ? "..." : "Upload"}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          {form.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image} alt="Profile preview" className="mt-3 h-16 w-16 rounded-full object-cover border border-violet-100" />
          )}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="pm-label" htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="pm-input pr-11"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label className="pm-label" htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              className="pm-input"
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
            />
          </div>
        </div>
        <p className="text-sm text-slate-500">
          Password must contain at least one uppercase letter, one lowercase letter and 6 characters.
        </p>
        <button type="submit" disabled={loading} className="pm-btn pm-btn-primary w-full !py-3.5 text-base">
          <UserPlus size={19} /> {loading ? "Creating account..." : "Register"}
        </button>
      </form>
      <AuthDivider />
      <GoogleButton onClick={handleGoogle} loading={loading} />
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Spinner label="Loading registration..." />}>
      <RegisterContent />
    </Suspense>
  );
}
