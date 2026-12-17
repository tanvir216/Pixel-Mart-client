"use client";

import Link from "next/link";
import { Scale, Trash2, Eye } from "lucide-react";
import { useCart } from "@/components/Providers";
import { formatPrice, effectivePrice } from "@/lib/utils";
import { EmptyState, SectionHeading, Stars } from "@/components/ui";

export default function ComparePage() {
  const { compare, toggleCompare, clearCompare } = useCart();

  const rows = [
    {
      label: "Price",
      render: (p) => (
        <span className="pm-heading text-xl font-extrabold text-violet-700">
          {formatPrice(effectivePrice(p))}
        </span>
      ),
    },
    { label: "Regular price", render: (p) => formatPrice(p.price) },
    { label: "Category", render: (p) => p.category },
    { label: "Seller", render: (p) => p.sellerName },
    {
      label: "Rating",
      render: (p) => (
        <span className="inline-flex items-center gap-2">
          <Stars value={p.ratingAvg} size={15} />{" "}
          {Number(p.ratingAvg || 0).toFixed(1)} ({p.ratingCount || 0})
        </span>
      ),
    },
    { label: "Total sales", render: (p) => p.totalSales || 0 },
    { label: "File type", render: (p) => p.fileType },
    { label: "File size", render: (p) => p.fileSize },
    { label: "Tags", render: (p) => (p.tags || []).join(", ") || "—" },
  ];

  return (
    <div className="pm-container py-14">
      <SectionHeading
        eyebrow="Compare"
        title="Compare Products"
        subtitle="Compare up to three digital products side by side before you buy."
      />
      {compare.length === 0 ? (
        <EmptyState
          title="Nothing to compare yet"
          message="Tap the compare icon on any product card to add it here (maximum 3 products)."
          action={
            <Link href="/explore" className="pm-btn pm-btn-primary">
              Explore Products
            </Link>
          }
        />
      ) : (
        <>
          <div className="pm-card overflow-x-auto pm-scrollbar">
            <table className="pm-table min-w-[720px]">
              <thead>
                <tr>
                  <th className="w-44">Product</th>
                  {compare.map((product) => (
                    <th
                      key={product._id}
                      className="!normal-case !tracking-normal"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="h-32 w-full rounded-xl object-cover"
                      />
                      <p className="pm-heading mt-3 text-base font-bold text-slate-800">
                        {product.name}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <Link
                          href={`/products/${product._id}`}
                          className="pm-btn pm-btn-primary !px-3 !py-2 text-sm"
                        >
                          <Eye size={15} /> Details
                        </Link>
                        <button
                          onClick={() => toggleCompare(product)}
                          className="pm-btn pm-btn-outline !px-3 !py-2 text-sm text-rose-600"
                        >
                          <Trash2 size={15} /> Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className="font-semibold text-slate-500">
                      {row.label}
                    </td>
                    {compare.map((product) => (
                      <td key={product._id}>{row.render(product)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/explore" className="pm-btn pm-btn-outline">
              <Scale size={17} /> Add More Products
            </Link>
            <button
              onClick={clearCompare}
              className="pm-btn pm-btn-ghost text-rose-600"
            >
              Clear comparison
            </button>
          </div>
        </>
      )}
    </div>
  );
}
