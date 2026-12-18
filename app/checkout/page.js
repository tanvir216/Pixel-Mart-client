"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CreditCard, ShieldCheck, Download, Loader2, Lock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice, effectivePrice } from "@/lib/utils";
import { useAuth, useCart } from "@/components/Providers";
import { EmptyState, SectionHeading, Spinner } from "@/components/ui";

export default function CheckoutPage() {
  const { user, sessionUser, loading } = useAuth();
  const { cart } = useCart();
  const router = useRouter();
  const [paying, setPaying] = useState(false);

  // Checkout is a protected page: guests are sent to login and come back here.
  useEffect(() => {
    if (!loading && !sessionUser) router.replace("/login?callback=/checkout");
  }, [loading, sessionUser, router]);

  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0,
  );
  const total = cart.reduce((sum, item) => sum + effectivePrice(item), 0);
  const discount = subtotal - total;

  async function handlePay() {
    if (!sessionUser) {
      toast.error("Please log in to complete your purchase.");
      router.push("/login?callback=/checkout");
      return;
    }
    setPaying(true);
    try {
      const res = await apiFetch("/api/orders/checkout", {
        method: "POST",
        body: { productIds: cart.map((item) => item._id) },
      });
      toast.success("Redirecting to secure Stripe checkout...");
      window.location.href = res.data.url;
    } catch (err) {
      toast.error(err.message);
      setPaying(false);
    }
  }

  if (loading || !sessionUser) return <Spinner label="Loading checkout..." />;

  return (
    <div className="pm-container py-14">
      <SectionHeading
        eyebrow="Checkout"
        title="Complete Your Purchase"
        subtitle="Review your order summary, then pay securely with Stripe. Downloads unlock after payment verification."
      />

      {cart.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Add a product to your cart before checking out."
          action={
            <Link href="/explore" className="pm-btn pm-btn-primary">
              Explore Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item._id}
                className="pm-card flex items-center gap-4 p-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="pm-heading truncate font-bold">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.category} · by {item.sellerName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-600">
                    <Download size={14} /> Instant download after payment
                  </p>
                </div>
                <div className="text-right">
                  <p className="pm-heading text-lg font-extrabold text-violet-700">
                    {formatPrice(effectivePrice(item))}
                  </p>
                  {item.discountPrice > 0 &&
                    item.discountPrice < item.price && (
                      <p className="text-sm text-slate-400 line-through">
                        {formatPrice(item.price)}
                      </p>
                    )}
                </div>
              </div>
            ))}

            <div className="pm-card p-6">
              <h3 className="pm-heading font-bold">Buyer information</h3>
              {sessionUser ? (
                <p className="mt-2 text-slate-600">
                  Purchasing as{" "}
                  <strong>{user?.name || sessionUser.name}</strong> (
                  {user?.email || sessionUser.email}). Downloads will appear in
                  your buyer dashboard.
                </p>
              ) : (
                <p className="mt-2 text-slate-600">
                  You are checking out as a guest.{" "}
                  <Link
                    href="/login?callback=/checkout"
                    className="font-semibold text-violet-700 hover:underline"
                  >
                    Log in
                  </Link>{" "}
                  or{" "}
                  <Link
                    href="/register?callback=/checkout"
                    className="font-semibold text-violet-700 hover:underline"
                  >
                    register
                  </Link>{" "}
                  to complete your purchase.
                </p>
              )}
            </div>
          </div>

          <aside className="pm-card h-fit p-6 lg:sticky lg:top-32">
            <h2 className="pm-heading text-xl font-bold">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-semibold">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Applicable Discount</dt>
                <dd className="font-semibold text-emerald-600">
                  -{formatPrice(discount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-violet-50 pt-3 text-lg">
                <dt className="font-bold">Final Amount</dt>
                <dd className="pm-heading font-extrabold text-violet-700">
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>
            <button
              onClick={handlePay}
              disabled={paying}
              className="pm-btn pm-btn-amber mt-6 w-full !py-3.5 text-base"
            >
              {paying ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <CreditCard size={19} />
              )}
              {paying
                ? "Preparing payment..."
                : `Pay ${formatPrice(total)} with Stripe`}
            </button>
            <p className="mt-4 flex items-start gap-2 text-sm text-slate-500">
              <Lock size={16} className="mt-0.5 shrink-0 text-emerald-500" />
              Test mode: use card 4242 4242 4242 4242, any future date and any
              CVC.
            </p>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-500">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
              Payment is initiated and verified by the PixelMart server — never
              by the browser alone.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
