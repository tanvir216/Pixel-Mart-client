"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import {
  Package, CheckCircle2, Clock3, XCircle, ShoppingBag, Wallet, Star,
  Eye, Pencil, Archive, Trash2, PlusCircle, Receipt, Percent,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice, formatDate, effectivePrice } from "@/lib/utils";
import DashboardShell from "./DashboardShell";
import ProfileForm from "./ProfileForm";
import ProductForm from "./ProductForm";
import { ChartCard, MonthlyBarChart, MonthlyLineChart } from "./DashboardCharts";
import { StatCard, StatusBadge, EmptyState, Spinner, Pagination, Stars } from "./ui";

function useFetch(path) {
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
  }, [path]);
  useEffect(() => {
    load();
  }, [load]);
  return { data, meta, loading, error, reload: load };
}

export function SellerOverview() {
  const { data, loading, error } = useFetch("/api/dashboard/seller");
  return (
    <DashboardShell role="seller" title="Overview" subtitle="Your products, sales and earnings — calculated from live marketplace data.">
      {loading ? (
        <Spinner label="Loading seller overview..." />
      ) : error ? (
        <EmptyState title="Could not load overview" message={error} />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Package} label="Total Products" value={data.totalProducts} hint={`${data.approvedProducts} approved · ${data.pendingProducts} pending · ${data.rejectedProducts} rejected`} tone="violet" />
            <StatCard icon={ShoppingBag} label="Total Sales" value={data.totalSales} hint={`Gross ${formatPrice(data.grossSales)}`} tone="sky" />
            <StatCard icon={Wallet} label="Estimated Earnings" value={formatPrice(data.netEarnings)} hint={`After 10% commission (${formatPrice(data.commission)})`} tone="emerald" />
            <StatCard icon={Star} label="Average Rating" value={Number(data.averageRating || 0).toFixed(1)} tone="amber" />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Monthly Sales" subtitle="Number of product sales in the last 6 months">
              <MonthlyBarChart data={data.monthly} bars={[{ key: "sales", name: "Sales" }]} />
            </ChartCard>
            <ChartCard title="Monthly Revenue & Earnings" subtitle="Gross revenue vs your 90% net earnings (USD)">
              <MonthlyLineChart
                data={data.monthly}
                lines={[
                  { key: "revenue", name: "Gross Revenue" },
                  { key: "earnings", name: "Net Earnings" },
                ]}
              />
            </ChartCard>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <div className="pm-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="pm-heading text-lg font-bold">Best-Selling Products</h2>
                <Link href="/dashboard/seller/products" className="text-sm font-semibold text-violet-700 hover:underline">My products</Link>
              </div>
              {data.bestSelling.length ? (
                <div className="mt-4 space-y-3">
                  {data.bestSelling.map((product) => (
                    <div key={product._id} className="flex items-center gap-4 rounded-2xl border border-violet-50 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.thumbnail} alt="" className="h-14 w-20 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{product.name}</p>
                        <p className="mt-0.5 text-sm text-slate-500">{product.totalSales} sales · ★ {Number(product.ratingAvg || 0).toFixed(1)}</p>
                      </div>
                      <StatusBadge status={product.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-slate-500">No products yet. <Link href="/dashboard/seller/products/add" className="font-semibold text-violet-700 hover:underline">Add your first product</Link></p>
              )}
            </div>

            <div className="pm-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="pm-heading text-lg font-bold">Recent Sales</h2>
                <Link href="/dashboard/seller/sales" className="text-sm font-semibold text-violet-700 hover:underline">View all</Link>
              </div>
              {data.recentSales.length ? (
                <div className="mt-4 space-y-3">
                  {data.recentSales.map((sale, i) => (
                    <div key={`${sale.orderId}-${i}`} className="flex items-center justify-between gap-3 rounded-2xl border border-violet-50 p-4">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{sale.productName}</p>
                        <p className="mt-0.5 text-sm text-slate-500">{formatDate(sale.purchaseDate)} · {sale.buyerName}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold text-emerald-600">+{formatPrice(sale.netEarnings)}</p>
                        <p className="text-xs text-slate-400">gross {formatPrice(sale.grossSale)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-slate-500">No sales yet. Approved products will start selling here.</p>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export function SellerAddProduct() {
  return (
    <DashboardShell role="seller" title="Add Product" subtitle="Submit a digital product for admin approval. It goes live once approved.">
      <ProductForm />
    </DashboardShell>
  );
}

export function SellerEditProduct({ productId }) {
  return (
    <DashboardShell
      role="seller"
      title="Edit Product"
      subtitle="Updating important information (name, price, file, description) sends the product back for admin re-approval."
    >
      <ProductForm productId={productId} />
    </DashboardShell>
  );
}

export function SellerProducts() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = `/api/products/mine/list?status=${status}&page=${page}&limit=10${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const { data, meta, loading, error, reload } = useFetch(query);

  async function handleArchive(product) {
    try {
      await apiFetch(`/api/products/${product._id}/archive`, { method: "PATCH" });
      toast.success("Product archived.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(product) {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete this product?",
      text: `"${product.name}" will be permanently removed from PixelMart.`,
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      confirmButtonColor: "#e11d48",
    });
    if (!result.isConfirmed) return;
    try {
      await apiFetch(`/api/products/${product._id}`, { method: "DELETE" });
      toast.success("Product deleted.");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardShell role="seller" title="My Products" subtitle="Only your own products are shown here.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <input
            className="pm-input !w-64"
            placeholder="Search my products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="pm-input !w-auto"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <Link href="/dashboard/seller/products/add" className="pm-btn pm-btn-primary">
          <PlusCircle size={17} /> Add Product
        </Link>
      </div>

      {loading ? (
        <Spinner label="Loading your products..." />
      ) : error ? (
        <EmptyState title="Could not load products" message={error} />
      ) : data.length ? (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[960px]">
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Price</th><th>Sales</th>
                  <th>Rating</th><th>Status</th><th>Created</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={product.thumbnail} alt="" className="h-12 w-[72px] rounded-lg object-cover" />
                        <div className="max-w-[280px]">
                          <p className="truncate font-semibold">{product.name}</p>
                          {product.status === "rejected" && product.rejectionReason && (
                            <p className="mt-1 text-xs leading-relaxed text-rose-600">
                              Rejection reason: {product.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td className="font-semibold text-violet-700">{formatPrice(effectivePrice(product))}</td>
                    <td>{product.totalSales || 0}</td>
                    <td>★ {Number(product.ratingAvg || 0).toFixed(1)} ({product.ratingCount || 0})</td>
                    <td><StatusBadge status={product.status} /></td>
                    <td>{formatDate(product.createdAt)}</td>
                    <td>
                      <div className="flex gap-1.5">
                        <Link href={`/products/${product._id}`} className="pm-btn pm-btn-outline !px-3 !py-2 text-sm" aria-label="View product">
                          <Eye size={15} />
                        </Link>
                        <Link href={`/dashboard/seller/products/edit/${product._id}`} className="pm-btn pm-btn-outline !px-3 !py-2 text-sm" aria-label="Edit product">
                          <Pencil size={15} />
                        </Link>
                        {product.status !== "archived" && (
                          <button className="pm-btn pm-btn-outline !px-3 !py-2 text-sm" onClick={() => handleArchive(product)} aria-label="Archive product">
                            <Archive size={15} />
                          </button>
                        )}
                        <button className="pm-btn pm-btn-ghost !px-3 !py-2 text-sm text-rose-600" onClick={() => handleDelete(product)} aria-label="Delete product">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPage={setPage} />
        </>
      ) : (
        <EmptyState
          title="No products found"
          message="Add your first digital product and submit it for admin approval."
          action={<Link href="/dashboard/seller/products/add" className="pm-btn pm-btn-primary"><PlusCircle size={17} /> Add Product</Link>}
        />
      )}
    </DashboardShell>
  );
}

export function SellerSales() {
  const { data, loading, error } = useFetch("/api/dashboard/seller/sales");
  return (
    <DashboardShell role="seller" title="Sales" subtitle="Order items for your products only, from successfully paid orders.">
      {loading ? (
        <Spinner label="Loading sales..." />
      ) : error ? (
        <EmptyState title="Could not load sales" message={error} />
      ) : data.length ? (
        <div className="pm-card overflow-x-auto pm-scrollbar">
          <table className="pm-table min-w-[960px]">
            <thead>
              <tr>
                <th>Order ID</th><th>Product</th><th>Buyer</th><th>Purchase Date</th>
                <th>Qty</th><th>Gross Sale</th><th>Commission (10%)</th><th>Net Earnings (90%)</th>
              </tr>
            </thead>
            <tbody>
              {data.map((sale, i) => (
                <tr key={`${sale.orderId}-${sale.productId}-${i}`}>
                  <td className="font-mono text-xs">{sale.orderId.slice(-8)}…</td>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sale.thumbnail} alt="" className="h-11 w-16 rounded-lg object-cover" />
                      <span className="max-w-[240px] truncate font-medium">{sale.productName}</span>
                    </div>
                  </td>
                  <td>{sale.buyerName}</td>
                  <td>{formatDate(sale.purchaseDate)}</td>
                  <td>{sale.quantity}</td>
                  <td className="font-semibold">{formatPrice(sale.grossSale)}</td>
                  <td className="text-rose-600">-{formatPrice(sale.commission)}</td>
                  <td className="font-bold text-emerald-600">{formatPrice(sale.netEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No sales yet" message="When buyers purchase your approved products, each sale will appear here." />
      )}
    </DashboardShell>
  );
}

export function SellerEarnings() {
  const { data, loading, error } = useFetch("/api/dashboard/seller/earnings");
  return (
    <DashboardShell
      role="seller"
      title="Earnings"
      subtitle="Platform commission is 10% of each successful sale. You keep 90%. Automated bank payouts are not part of this assignment — this page reports your earnings."
    >
      {loading ? (
        <Spinner label="Loading earnings..." />
      ) : error ? (
        <EmptyState title="Could not load earnings" message={error} />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <StatCard icon={Receipt} label="Total Gross Sales" value={formatPrice(data.totalGross)} tone="violet" />
            <StatCard icon={Percent} label="Platform Commission (10%)" value={formatPrice(data.totalCommission)} tone="rose" />
            <StatCard icon={Wallet} label="Net Earnings (90%)" value={formatPrice(data.totalNet)} tone="emerald" />
          </div>
          <div className="mt-8">
            <ChartCard title="Earnings History" subtitle="Monthly gross revenue vs net earnings (USD)">
              <MonthlyBarChart
                data={data.monthly}
                bars={[
                  { key: "revenue", name: "Gross Revenue" },
                  { key: "earnings", name: "Net Earnings" },
                ]}
              />
            </ChartCard>
          </div>
          <div className="pm-card mt-8 p-6">
            <h2 className="pm-heading text-lg font-bold">Earnings Breakdown</h2>
            {data.history.length ? (
              <div className="mt-4 overflow-x-auto pm-scrollbar">
                <table className="pm-table min-w-[760px]">
                  <thead>
                    <tr><th>Date</th><th>Product</th><th>Gross</th><th>Commission</th><th>Net</th></tr>
                  </thead>
                  <tbody>
                    {data.history.map((sale, i) => (
                      <tr key={`${sale.orderId}-${i}`}>
                        <td>{formatDate(sale.purchaseDate)}</td>
                        <td className="max-w-[320px] truncate font-medium">{sale.productName}</td>
                        <td>{formatPrice(sale.grossSale)}</td>
                        <td className="text-rose-600">-{formatPrice(sale.commission)}</td>
                        <td className="font-bold text-emerald-600">{formatPrice(sale.netEarnings)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-slate-500">No earnings yet.</p>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export function SellerReviews() {
  const [rating, setRating] = useState("");
  const [productId, setProductId] = useState("");
  const qs = new URLSearchParams();
  if (rating) qs.set("rating", rating);
  if (productId) qs.set("productId", productId);
  const path = `/api/reviews/seller${qs.toString() ? `?${qs.toString()}` : ""}`;
  const { data, loading, error } = useFetch(path);
  const { data: myProducts } = useFetch("/api/products/mine/list?limit=60");
  return (
    <DashboardShell role="seller" title="Product Reviews" subtitle="Reviews buyers left on your products. Sellers cannot edit or delete customer reviews.">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="pm-label !mb-0" htmlFor="seller-review-product">Filter by product</label>
        <select id="seller-review-product" className="pm-input !w-auto max-w-xs" value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">All products</option>
          {(myProducts || []).map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <label className="pm-label !mb-0" htmlFor="seller-review-rating">Filter by rating</label>
        <select id="seller-review-rating" className="pm-input !w-auto" value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} stars</option>
          ))}
        </select>
      </div>
      {loading ? (
        <Spinner label="Loading reviews..." />
      ) : error ? (
        <EmptyState title="Could not load reviews" message={error} />
      ) : data.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {data.map((review) => (
            <article key={review._id} className="pm-card p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/products/${review.productId}`} className="font-bold hover:text-violet-700">{review.productName}</Link>
                  <p className="mt-1 text-sm text-slate-500">by {review.reviewerName} · {formatDate(review.createdAt)}</p>
                </div>
                <Stars value={review.rating} size={15} />
              </div>
              <p className="mt-4 leading-relaxed text-slate-600">{review.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No reviews yet" message="Verified buyer reviews on your products will appear here." />
      )}
    </DashboardShell>
  );
}

export function SellerProfile() {
  return (
    <DashboardShell role="seller" title="Seller Profile" subtitle="Update your profile and store information shown on your public store page.">
      <ProfileForm role="seller" />
    </DashboardShell>
  );
}

// Re-exported icons used by overview stat hints (kept for clarity).
export const sellerStatusIcons = { CheckCircle2, Clock3, XCircle };
