"use client";

import Link from "next/link";
import { ShoppingCart, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/Providers";
import { formatPrice, effectivePrice } from "@/lib/utils";
import { EmptyState, SectionHeading } from "@/components/ui";

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useCart();
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0,
  );
  const total = cart.reduce((sum, item) => sum + effectivePrice(item), 0);
  const discount = subtotal - total;

  return (
    <div className="pm-container py-14">
      <SectionHeading
        eyebrow="Cart"
        title="Your Shopping Cart"
        subtitle="Digital products are delivered instantly after payment — no shipping, ever."
      />
      {cart.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Browse the marketplace and add templates, UI kits, code or e-books to your cart."
          action={
            <Link href="/explore" className="pm-btn pm-btn-primary">
              Explore Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item._id}
                className="pm-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <Link href={`/products/${item._id}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail}
                    alt={item.name}
                    className="h-24 w-full rounded-xl object-cover sm:w-36"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <span className="pm-badge bg-violet-100 text-violet-700">
                    {item.category}
                  </span>
                  <Link href={`/products/${item._id}`}>
                    <h3 className="pm-heading mt-2 font-bold leading-snug hover:text-violet-700">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">
                    by {item.sellerName} · Instant download
                  </p>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <div className="text-right">
                    <p className="pm-heading text-xl font-extrabold text-violet-700">
                      {formatPrice(effectivePrice(item))}
                    </p>
                    {item.discountPrice > 0 &&
                      item.discountPrice < item.price && (
                        <p className="text-sm text-slate-400 line-through">
                          {formatPrice(item.price)}
                        </p>
                      )}
                  </div>
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="pm-btn pm-btn-ghost !px-3 !py-2 text-rose-500 hover:!bg-rose-50"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={17} /> Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={clearCart}
              className="text-sm font-medium text-slate-500 hover:text-rose-600"
            >
              Clear entire cart
            </button>
          </div>

          <aside className="pm-card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="pm-heading text-xl font-bold">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-semibold">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Discount</dt>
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
            <Link
              href="/checkout"
              className="pm-btn pm-btn-amber mt-6 w-full !py-3.5"
            >
              <ShoppingCart size={18} /> Proceed to Checkout{" "}
              <ArrowRight size={17} />
            </Link>
            <p className="mt-4 flex items-start gap-2 text-sm text-slate-500">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
              Secure Stripe payment, verified by our server before your
              downloads unlock.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
