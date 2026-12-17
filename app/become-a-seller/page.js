"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Store,
  BadgeCheck,
  Clock3,
  XCircle,
  ArrowRight,
  Percent,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/Providers";
import { SectionHeading, Spinner, StatusBadge } from "@/components/ui";

export default function BecomeSellerPage() {
  const { user, sessionUser, loading } = useAuth();
  const [application, setApplication] = useState(undefined);
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    portfolio: "",
    experience: "",
    productTypes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const loadApplication = useCallback(async () => {
    if (!sessionUser) {
      setApplication(null);
      return;
    }
    try {
      const res = await apiFetch("/api/sellers/my-application");
      setApplication(res.data);
    } catch (_) {
      setApplication(null);
    }
  }, [sessionUser]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.storeName.trim() || !form.storeDescription.trim()) {
      toast.error("Store name and store description are required.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/sellers/apply", { method: "POST", body: form });
      toast.success(
        "Seller application submitted! The admin will review it soon.",
      );
      loadApplication();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || application === undefined)
    return <Spinner label="Loading seller application..." />;

  return (
    <div className="pm-container py-16">
      <SectionHeading
        eyebrow="Become a Seller"
        title="Turn your digital work into income"
        subtitle="Apply with your store details. Once an admin approves your application, your account automatically becomes a Seller account."
      />

      <div className="mb-12 grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: Percent,
            title: "Keep 90% of every sale",
            text: "A transparent 10% platform commission — nothing hidden.",
          },
          {
            icon: BarChart3,
            title: "Real analytics",
            text: "Sales, earnings, ratings and monthly charts from live data.",
          },
          {
            icon: ShieldCheck,
            title: "Reviewed marketplace",
            text: "Products are approved before listing, so buyers trust the store.",
          },
        ].map((item) => (
          <div key={item.title} className="pm-card p-6">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-violet-700">
              <item.icon size={24} />
            </span>
            <h3 className="pm-heading mt-4 text-lg font-bold">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-3xl">
        {!sessionUser ? (
          <div className="pm-card p-10 text-center">
            <Store size={44} className="mx-auto text-violet-600" />
            <h2 className="pm-heading mt-4 text-2xl font-bold">
              Log in to apply as a seller
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-500">
              Seller applications are available to registered buyers. Create a
              free account or log in, then submit your store details here.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/login?callback=/become-a-seller"
                className="pm-btn pm-btn-primary !px-7 !py-3"
              >
                Login
              </Link>
              <Link
                href="/register?callback=/become-a-seller"
                className="pm-btn pm-btn-outline !px-7 !py-3"
              >
                Register
              </Link>
            </div>
          </div>
        ) : user?.role === "seller" ? (
          <div className="pm-card p-10 text-center">
            <BadgeCheck size={48} className="mx-auto text-emerald-500" />
            <h2 className="pm-heading mt-4 text-2xl font-bold">
              You are already a seller
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-500">
              Your store is active. Add products, track sales and check earnings
              from your Seller Dashboard.
            </p>
            <Link
              href="/dashboard/seller"
              className="pm-btn pm-btn-primary mt-7 !px-7 !py-3"
            >
              Open Seller Dashboard <ArrowRight size={17} />
            </Link>
          </div>
        ) : user?.role === "admin" ? (
          <div className="pm-card p-10 text-center">
            <ShieldCheck size={48} className="mx-auto text-violet-600" />
            <h2 className="pm-heading mt-4 text-2xl font-bold">
              Admins manage sellers
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-500">
              Review pending seller applications from the Admin Dashboard.
            </p>
            <Link
              href="/dashboard/admin/sellers"
              className="pm-btn pm-btn-primary mt-7 !px-7 !py-3"
            >
              Review Applications <ArrowRight size={17} />
            </Link>
          </div>
        ) : application?.status === "pending" ? (
          <div className="pm-card p-10 text-center">
            <Clock3 size={48} className="mx-auto text-amber-500" />
            <h2 className="pm-heading mt-4 text-2xl font-bold">
              Application under review
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-500">
              Your application for <strong>{application.storeName}</strong> is
              pending. Seller Dashboard features unlock automatically after
              admin approval.
            </p>
            <div className="mt-5">
              <StatusBadge status="pending" />
            </div>
          </div>
        ) : (
          <div className="pm-card p-8 sm:p-10">
            {application?.status === "rejected" && (
              <div className="mb-6 flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-800">
                <XCircle className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Your previous application was rejected.
                  </p>
                  {application.adminNote && (
                    <p className="mt-1 text-sm">
                      Admin note: {application.adminNote}
                    </p>
                  )}
                  <p className="mt-1 text-sm">
                    You can update your details and apply again below.
                  </p>
                </div>
              </div>
            )}
            <h2 className="pm-heading text-2xl font-bold">
              Seller application
            </h2>
            <p className="mt-2 text-slate-500">
              Tell us about your store and what you plan to sell.
            </p>
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="pm-label" htmlFor="storeName">
                  Store name *
                </label>
                <input
                  id="storeName"
                  className="pm-input"
                  placeholder="e.g. Nova UI Studio"
                  value={form.storeName}
                  onChange={(e) =>
                    setForm({ ...form, storeName: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="pm-label" htmlFor="storeDescription">
                  Store description *
                </label>
                <textarea
                  id="storeDescription"
                  className="pm-input min-h-28"
                  placeholder="What do you create, and who is it for?"
                  value={form.storeDescription}
                  onChange={(e) =>
                    setForm({ ...form, storeDescription: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="pm-label" htmlFor="portfolio">
                    Portfolio link
                  </label>
                  <input
                    id="portfolio"
                    className="pm-input"
                    placeholder="https://..."
                    value={form.portfolio}
                    onChange={(e) =>
                      setForm({ ...form, portfolio: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="pm-label" htmlFor="experience">
                    Experience
                  </label>
                  <input
                    id="experience"
                    className="pm-input"
                    placeholder="e.g. 3 years of UI design"
                    value={form.experience}
                    onChange={(e) =>
                      setForm({ ...form, experience: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="pm-label" htmlFor="productTypes">
                  Product types you will sell
                </label>
                <input
                  id="productTypes"
                  className="pm-input"
                  placeholder="e.g. Figma UI kits, dashboard templates"
                  value={form.productTypes}
                  onChange={(e) =>
                    setForm({ ...form, productTypes: e.target.value })
                  }
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="pm-btn pm-btn-primary w-full !py-3.5 text-base"
              >
                <Store size={19} />{" "}
                {submitting ? "Submitting..." : "Submit Seller Application"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
