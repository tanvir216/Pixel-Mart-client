"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { signIn, signOut } from "@/lib/auth-client";
import { apiFetch, clearTokenCache } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/utils";
import AuthShell, { GoogleButton, AuthDivider } from "@/components/AuthShell";
import { Spinner } from "@/components/ui";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callback") || "";
  // Only allow in-site paths (prevents open redirects).
  const callback = rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "";
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await signIn.email({
        email: form.email.trim(),
        password: form.password,
      });
      if (error) throw new Error(error.message || "Login failed. Check your email and password.");
      clearTokenCache();

      // Verify the account with the server (role + blocked status).
      let me;
      try {
        me = await apiFetch("/api/users/me");
      } catch (meErr) {
        if (/blocked/i.test(meErr.message)) {
          await signOut();
          clearTokenCache();
          throw new Error(meErr.message);
        }
      }
      toast.success("Welcome back to PixelMart!");
      router.push(callback || (me ? dashboardPathForRole(me.data.role) : "/dashboard"));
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
      title="Welcome back"
      subtitle="Log in to access your purchases, downloads and dashboard."
      footer={
        <>
          New to PixelMart?{" "}
          <Link href={`/register${callback ? `?callback=${encodeURIComponent(callback)}` : ""}`} className="font-semibold text-violet-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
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
          <label className="pm-label" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className="pm-input pr-12"
              placeholder="Your password"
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
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="pm-btn pm-btn-primary w-full !py-3.5 text-base">
          <LogIn size={19} /> {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <AuthDivider />
      <GoogleButton onClick={handleGoogle} loading={loading} />
      <div className="mt-6 rounded-xl bg-violet-50 p-4 text-sm leading-relaxed text-violet-900">
        <p className="font-semibold">Demo accounts (after running the seed)</p>
        <p className="mt-1">Admin: admin@pixelmart.test / Admin123</p>
        <p>Seller: seller@pixelmart.test / Seller123</p>
        <p>Buyer: buyer@pixelmart.test / Buyer123</p>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Spinner label="Loading login..." />}>
      <LoginContent />
    </Suspense>
  );
}
