"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ShoppingBag, Wallet, Download, Star, Eye, Pencil, Trash2, Heart, Receipt,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { useAuth } from "./Providers";
import DashboardShell from "./DashboardShell";
import ProfileForm from "./ProfileForm";
import ProductCard from "./ProductCard";
import { StatCard, StatusBadge, EmptyState, Spinner, Modal, Stars, Pagination } from "./ui";

function useFetch(path, deps = []) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(path);
      setData(res.data);
      setMeta(res.meta || null);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, meta, loading, error, reload: load };
}

async function downloadProduct(orderId, productId) {
  try {
    const res = await apiFetch(`/api/orders/${orderId}/download/${productId}`);
    if (res.data.downloadUrl) {
      window.open(res.data.downloadUrl, "_blank", "noopener,noreferrer");
      toast.success(`Downloading ${res.data.productName}...`);
    } else {
      toast.success(`Your file is ready. Storage key: ${res.data.storageKey}`);
    }
  } catch (err) {
    toast.error(err.message);
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isPaidOrder(order) {
  return order?.status === "paid" || order?.paymentStatus === "paid";
}

// Opens a self-contained printable invoice (no extra dependencies).
function openInvoice(order, buyer) {
  const win = window.open("", "_blank");
  if (!win) {
    toast.error("Please allow pop-ups to open the invoice.");
    return;
  }
  const buyerName = order.buyerName || buyer?.name || "PixelMart Buyer";
  const buyerEmail = order.buyerEmail || buyer?.email || "";
  const couponDiscount = Number(order.couponDiscount) || 0;
  const rows = (order.items || [])
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.name)}<div class="muted">by ${escapeHtml(item.sellerName || "PixelMart seller")}</div></td>
        <td class="right">${escapeHtml(formatPrice(item.price))}</td>
      </tr>`,
    )
    .join("");
  const couponRow =
    couponDiscount > 0 || order.couponCode
      ? `<tr><td>Coupon${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</td><td class="right green">-${escapeHtml(formatPrice(couponDiscount))}</td></tr>`
      : "";
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>PixelMart Invoice ${escapeHtml(order._id)}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #1e1b2e; margin: 40px; }
  h1 { color: #6d28d9; margin: 0 0 4px; font-size: 28px; }
  .muted { color: #6b7280; font-size: 13px; }
  .meta { margin: 24px 0; line-height: 1.7; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { padding: 10px 8px; border-bottom: 1px solid #ede9fe; text-align: left; vertical-align: top; }
  th { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
  .right { text-align: right; }
  .green { color: #059669; }
  .total td { border-bottom: none; border-top: 2px solid #6d28d9; font-size: 18px; font-weight: bold; color: #6d28d9; }
  button { margin-top: 28px; padding: 10px 22px; border: none; border-radius: 10px; background: #6d28d9; color: #fff; font-size: 15px; font-weight: bold; cursor: pointer; }
  @media print { button { display: none; } body { margin: 16px; } }
</style>
</head>
<body>
  <h1>PixelMart Invoice</h1>
  <div class="muted">Digital product marketplace — thank you for your purchase.</div>
  <div class="meta">
    <div><strong>Order ID:</strong> ${escapeHtml(order._id)}</div>
    <div><strong>Date:</strong> ${escapeHtml(formatDate(order.createdAt))}</div>
    <div><strong>Buyer:</strong> ${escapeHtml(buyerName)}${buyerEmail ? ` (${escapeHtml(buyerEmail)})` : ""}</div>
    ${order.transactionId ? `<div><strong>Transaction ID:</strong> ${escapeHtml(order.transactionId)}</div>` : ""}
  </div>
  <table>
    <thead><tr><th>Product</th><th class="right">Price</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <table>
    <tbody>
      <tr><td>Subtotal</td><td class="right">${escapeHtml(formatPrice(order.subtotal))}</td></tr>
      <tr><td>Discount</td><td class="right green">-${escapeHtml(formatPrice(order.discount))}</td></tr>
      ${couponRow}
      <tr class="total"><td>Total Paid</td><td class="right">${escapeHtml(formatPrice(order.total))}</td></tr>
    </tbody>
  </table>
  <button onclick="window.print()">Print / Save as PDF</button>
</body>
</html>`);
  win.document.close();
}

function OrderDetailsModal({ order, onClose }) {
  const { user, sessionUser } = useAuth();
  if (!order) return null;
  return (
    <Modal open title="Order Details" onClose={onClose} wide>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <p><span className="text-slate-500">Order ID:</span> <span className="break-all font-mono">{order._id}</span></p>
        <p><span className="text-slate-500">Purchase date:</span> <strong>{formatDate(order.createdAt)}</strong></p>
        <p><span className="text-slate-500">Payment status:</span> <StatusBadge status={order.paymentStatus} /></p>
        <p><span className="text-slate-500">Order status:</span> <StatusBadge status={order.status} /></p>
        {order.transactionId && (
          <p className="sm:col-span-2"><span className="text-slate-500">Transaction ID:</span> <span className="break-all font-mono">{order.transactionId}</span></p>
        )}
      </div>
      <div className="mt-5 space-y-3">
        {order.items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 rounded-2xl border border-violet-50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.thumbnail} alt={item.name} className="h-16 w-24 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.productId}`} className="font-semibold hover:text-violet-700">{item.name}</Link>
              <p className="text-sm text-slate-500">by {item.sellerName}</p>
            </div>
            <p className="font-bold text-violet-700">{formatPrice(item.price)}</p>
            {order.status === "paid" && (
              <button className="pm-btn pm-btn-primary !px-4 !py-2.5 text-sm" onClick={() => downloadProduct(order._id, item.productId)}>
                <Download size={16} /> Download
              </button>
            )}
          </div>
        ))}
      </div>
      <dl className="mt-5 space-y-2 border-t border-violet-50 pt-4 text-[15px]">
        <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatPrice(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">Discount</dt><dd className="font-semibold text-emerald-600">-{formatPrice(order.discount)}</dd></div>
        {(Number(order.couponDiscount) > 0 || order.couponCode) && (
          <div className="flex justify-between"><dt className="text-slate-500">Coupon{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd className="font-semibold text-emerald-600">-{formatPrice(order.couponDiscount)}</dd></div>
        )}
        <div className="flex justify-between text-lg"><dt className="font-bold">Total Paid</dt><dd className="font-extrabold text-violet-700">{formatPrice(order.total)}</dd></div>
      </dl>
      {isPaidOrder(order) && (
        <button
          className="pm-btn pm-btn-outline mt-5"
          onClick={() => openInvoice(order, user || sessionUser)}
        >
          <Receipt size={16} /> Invoice
        </button>
      )}
    </Modal>
  );
}

export function BuyerOverview() {
  const { data, loading, error } = useFetch("/api/dashboard/buyer");
  const [selectedOrder, setSelectedOrder] = useState(null);

  return (
    <DashboardShell role="buyer" title="Overview" subtitle="Your purchases, downloads and reviews at a glance.">
      {loading ? (
        <Spinner label="Loading your overview..." />
      ) : error ? (
        <EmptyState title="Could not load overview" message={error} />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={ShoppingBag} label="Total Purchases" value={data.totalPurchases} tone="violet" />
            <StatCard icon={Wallet} label="Total Amount Spent" value={formatPrice(data.totalSpent)} tone="amber" />
            <StatCard icon={Download} label="Downloadable Products" value={data.downloadableProducts} tone="emerald" />
            <StatCard icon={Star} label="Total Reviews" value={data.totalReviews} tone="sky" />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <div className="pm-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="pm-heading text-lg font-bold">Recent Purchases</h2>
                <Link href="/dashboard/buyer/purchases" className="text-sm font-semibold text-violet-700 hover:underline">View all</Link>
              </div>
              {data.recentPurchases.length ? (
                <div className="mt-4 space-y-3">
                  {data.recentPurchases.map((order) => (
                    <button
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-violet-50 p-4 text-left transition hover:border-violet-200 hover:bg-violet-50/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{order.items.map((i) => i.name).join(", ")}</p>
                        <p className="mt-1 text-sm text-slate-500">{formatDate(order.createdAt)} · {order.items.length} item(s)</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold text-violet-700">{formatPrice(order.total)}</p>
                        <StatusBadge status={order.status} />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-slate-500">No purchases yet. <Link href="/explore" className="font-semibold text-violet-700 hover:underline">Explore products</Link></p>
              )}
            </div>

            <div className="pm-card p-6">
              <h2 className="pm-heading text-lg font-bold">Recently Accessed Downloads</h2>
              {data.recentDownloads.length ? (
                <div className="mt-4 space-y-3">
                  {data.recentDownloads.map((download, i) => (
                    <div key={`${download.productId}-${i}`} className="flex items-center justify-between gap-3 rounded-2xl border border-violet-50 p-4">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{download.productName}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          Downloaded {download.count} time(s) · Last {formatDate(download.lastAccessedAt)}
                        </p>
                      </div>
                      <button
                        className="pm-btn pm-btn-outline !px-4 !py-2.5 text-sm"
                        onClick={() => downloadProduct(download.orderId, download.productId)}
                      >
                        <Download size={16} /> Again
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-slate-500">Downloads you open will appear here for quick access.</p>
              )}
            </div>
          </div>
          <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </>
      )}
    </DashboardShell>
  );
}

export function BuyerPurchases() {
  const { user, sessionUser } = useAuth();
  const [page, setPage] = useState(1);
  const { data, meta, loading, error } = useFetch(`/api/orders/mine?page=${page}&limit=10`);
  const [selectedOrder, setSelectedOrder] = useState(null);

  return (
    <DashboardShell role="buyer" title="My Purchases" subtitle="Every order you placed, with secure downloads for paid products.">
      {loading ? (
        <Spinner label="Loading your purchases..." />
      ) : error ? (
        <EmptyState title="Could not load purchases" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[860px]">
              <thead>
                <tr>
                  <th>Order ID</th><th>Purchase Date</th><th>Purchased Products</th>
                  <th>Total Amount</th><th>Payment Status</th><th>Order Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((order) => (
                  <tr key={order._id}>
                    <td className="font-mono text-xs">{order._id.slice(-8)}…</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={order.items[0]?.thumbnail} alt="" className="h-11 w-16 rounded-lg object-cover" />
                        <span className="max-w-[260px] truncate font-medium">
                          {order.items.map((i) => i.name).join(", ")}
                        </span>
                      </div>
                    </td>
                    <td className="font-bold text-violet-700">{formatPrice(order.total)}</td>
                    <td><StatusBadge status={order.paymentStatus} /></td>
                    <td><StatusBadge status={order.status} /></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="pm-btn pm-btn-outline !px-3 !py-2 text-sm" onClick={() => setSelectedOrder(order)}>
                          <Eye size={15} /> Details
                        </button>
                        {order.status === "paid" && order.items.length === 1 && (
                          <button className="pm-btn pm-btn-primary !px-3 !py-2 text-sm" onClick={() => downloadProduct(order._id, order.items[0].productId)}>
                            <Download size={15} /> Download
                          </button>
                        )}
                        {isPaidOrder(order) && (
                          <button className="pm-btn pm-btn-outline !px-3 !py-2 text-sm" onClick={() => openInvoice(order, user || sessionUser)}>
                            <Receipt size={15} /> Invoice
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
          <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
        </>
      ) : (
        <EmptyState
          title="No purchases yet"
          message="When you buy a digital product, your order and download will appear here."
          action={<Link href="/explore" className="pm-btn pm-btn-primary">Explore Products</Link>}
        />
      )}
    </DashboardShell>
  );
}

export function BuyerReviews() {
  const { data: reviews, loading, error, reload } = useFetch("/api/reviews/mine");
  const { data: orders } = useFetch("/api/orders/mine?limit=50");
  const [form, setForm] = useState({ productId: "", rating: 5, comment: "" });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const purchasedProducts = (orders || [])
    .filter((order) => order.status === "paid")
    .flatMap((order) => order.items)
    .filter((item, index, arr) => arr.findIndex((i) => i.productId === item.productId) === index);
  const reviewedIds = new Set((reviews || []).map((r) => String(r.productId)));
  const reviewable = purchasedProducts.filter((item) => !reviewedIds.has(String(item.productId)));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.comment.trim()) return toast.error("Please write your review.");
    if (!editing && !form.productId) return toast.error("Please choose a purchased product.");
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/reviews/${editing._id}`, {
          method: "PUT",
          body: { rating: form.rating, comment: form.comment },
        });
        toast.success("Review updated.");
      } else {
        await apiFetch("/api/reviews", { method: "POST", body: form });
        toast.success("Review published. Thank you!");
      }
      setForm({ productId: "", rating: 5, comment: "" });
      setEditing(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(review) {
    try {
      await apiFetch(`/api/reviews/${review._id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell role="buyer" title="My Reviews" subtitle="Review products you purchased. One review per product — edit or delete anytime.">
      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <div>
          {loading ? (
            <Spinner label="Loading your reviews..." />
          ) : error ? (
            <EmptyState title="Could not load reviews" message={error} />
          ) : reviews.length ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article key={review._id} className="pm-card p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {review.productThumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={review.productThumbnail} alt="" className="h-14 w-20 rounded-xl object-cover" />
                      )}
                      <div>
                        <Link href={`/products/${review.productId}`} className="font-bold hover:text-violet-700">
                          {review.productName}
                        </Link>
                        <p className="mt-1 text-sm text-slate-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars value={review.rating} size={15} />
                  </div>
                  <p className="mt-4 leading-relaxed text-slate-600">{review.comment}</p>
                  {review.status === "removed" && (
                    <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                      Removed by admin{review.moderationReason ? `: ${review.moderationReason}` : ""}
                    </p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      className="pm-btn pm-btn-outline !px-4 !py-2 text-sm"
                      onClick={() => {
                        setEditing(review);
                        setForm({ productId: review.productId, rating: review.rating, comment: review.comment });
                      }}
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button className="pm-btn pm-btn-ghost !px-4 !py-2 text-sm text-rose-600" onClick={() => handleDelete(review)}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No reviews yet" message="Buy a product, then share your experience to help other buyers." />
          )}
        </div>

        <form onSubmit={handleSubmit} className="pm-card h-fit space-y-5 p-6">
          <h2 className="pm-heading text-lg font-bold">{editing ? "Edit review" : "Write a review"}</h2>
          {!editing && (
            <div>
              <label className="pm-label" htmlFor="review-product">Purchased product</label>
              <select
                id="review-product"
                className="pm-input"
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
              >
                <option value="">Select a product you bought</option>
                {reviewable.map((item) => (
                  <option key={item.productId} value={item.productId}>{item.name}</option>
                ))}
              </select>
              {reviewable.length === 0 && (
                <p className="mt-2 text-sm text-slate-500">
                  No unreviewed purchases. <Link href="/explore" className="font-semibold text-violet-700 hover:underline">Find something new</Link>
                </p>
              )}
            </div>
          )}
          <div>
            <span className="pm-label">Rating</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} type="button" onClick={() => setForm({ ...form, rating: value })} aria-label={`${value} stars`}>
                  <Star size={28} className={value <= form.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="pm-label" htmlFor="review-comment">Comment</label>
            <textarea
              id="review-comment"
              className="pm-input min-h-28"
              placeholder="What did you like? How was the quality and documentation?"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
            />
          </div>
          <button type="submit" disabled={saving} className="pm-btn pm-btn-primary w-full">
            {saving ? "Saving..." : editing ? "Update Review" : "Submit Review"}
          </button>
          {editing && (
            <button
              type="button"
              className="pm-btn pm-btn-outline w-full"
              onClick={() => {
                setEditing(null);
                setForm({ productId: "", rating: 5, comment: "" });
              }}
            >
              Cancel Editing
            </button>
          )}
        </form>
      </div>
    </DashboardShell>
  );
}

export function BuyerWishlist() {
  const { data, loading, error, reload } = useFetch("/api/users/me/wishlist");

  async function remove(productId) {
    try {
      await apiFetch(`/api/users/me/wishlist/${productId}`, { method: "DELETE" });
      toast.success("Removed from wishlist.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell role="buyer" title="Wishlist" subtitle="Products you saved for later.">
      {loading ? (
        <Spinner label="Loading wishlist..." />
      ) : error ? (
        <EmptyState title="Could not load wishlist" message={error} />
      ) : data.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((product) => (
            <div key={product._id} className="flex flex-col gap-3">
              <div className="flex-1 [&>*]:h-full">
                <ProductCard product={product} />
              </div>
              <button className="pm-btn pm-btn-outline w-full text-rose-600" onClick={() => remove(product._id)}>
                <Heart size={16} /> Remove from Wishlist
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Your wishlist is empty"
          message="Tap the heart icon on any product to save it here."
          action={<Link href="/explore" className="pm-btn pm-btn-primary">Explore Products</Link>}
        />
      )}
    </DashboardShell>
  );
}

export function BuyerProfile() {
  return (
    <DashboardShell role="buyer" title="Profile" subtitle="Update your public profile and contact information.">
      <ProfileForm role="buyer" />
    </DashboardShell>
  );
}
