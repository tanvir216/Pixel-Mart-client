"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BadgeCheck, Package, TrendingUp, CalendarDays } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import { Avatar, EmptyState, Spinner, SectionHeading } from "@/components/ui";

export default function SellerProfilePage() {
  const { id } = useParams();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/users/seller/${id}`, { auth: false })
      .then((res) => {
        setSeller(res.data);
        setProducts(res.products || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading seller store..." />;
  if (error || !seller) {
    return (
      <div className="pm-container py-16">
        <EmptyState title="Seller not found" message={error} action={<Link href="/explore" className="pm-btn pm-btn-primary">Explore Products</Link>} />
      </div>
    );
  }

  return (
    <div className="pm-container py-12">
      <div className="pm-gradient relative overflow-hidden rounded-[2rem] px-8 py-12 text-white sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-400/30 blur-3xl" />
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Avatar src={seller.image} name={seller.name} size="h-24 w-24" />
          <div>
            <h1 className="pm-heading flex flex-wrap items-center gap-2 text-3xl font-extrabold sm:text-4xl">
              {seller.name} <BadgeCheck className="text-amber-300" size={28} />
            </h1>
            <p className="mt-1 text-violet-100">by {seller.ownerName}</p>
            {seller.bio && <p className="mt-3 max-w-2xl leading-relaxed text-violet-50">{seller.bio}</p>}
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5">
                <Package size={15} /> {seller.productCount} products
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5">
                <TrendingUp size={15} /> {seller.totalSales} sales
              </span>
              {seller.joinedAt && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5">
                  <CalendarDays size={15} /> Joined {formatDate(seller.joinedAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="pt-14">
        <SectionHeading eyebrow="Store" title={`Products by ${seller.name}`} center={false} />
        {products.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} showSales />
            ))}
          </div>
        ) : (
          <EmptyState title="No approved products yet" message="This seller has not published any approved products." />
        )}
      </section>
    </div>
  );
}
