"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Heart, Scale, ShoppingCart, Eye, Flame } from "lucide-react";
import { useAuth, useCart } from "./Providers";
import { apiFetch } from "@/lib/api";
import { formatPrice, effectivePrice } from "@/lib/utils";
import { Stars } from "./ui";

export default function ProductCard({ product, showSales = false }) {
  const { user, sessionUser } = useAuth();
  const { addToCart, toggleCompare, isComparing } = useCart();
  const router = useRouter();
  const price = effectivePrice(product);
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  async function handleWishlist(e) {
    e.preventDefault();
    if (!sessionUser) {
      toast.error("Please log in to use the wishlist.");
      router.push(`/login?callback=/products/${product._id}`);
      return;
    }
    try {
      await apiFetch(`/api/users/me/wishlist/${product._id}`, { method: "POST" });
      toast.success("Added to your wishlist.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  function handleCompare(e) {
    e.preventDefault();
    const result = toggleCompare(product);
    if (result === "added") toast.success("Added to comparison (max 3).");
    else if (result === "removed") toast.success("Removed from comparison.");
    else toast.error("You can compare up to 3 products.");
  }

  function handleCart(e) {
    e.preventDefault();
    if (addToCart(product)) toast.success("Added to cart.");
    else toast.error("This product is already in your cart.");
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -6 }}
      className="pm-card group flex h-full flex-col overflow-hidden"
    >
      <div className="relative overflow-hidden">
        <Link href={`/products/${product._id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt={product.name}
            className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white shadow">
            -{discountPercent}%
          </span>
        )}
        {showSales && product.totalSales > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white">
            <Flame size={13} className="text-amber-400" /> {product.totalSales} sold
          </span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            onClick={handleWishlist}
            aria-label="Add to wishlist"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-slate-600 shadow transition hover:text-rose-500"
          >
            <Heart size={17} />
          </button>
          <button
            onClick={handleCompare}
            aria-label="Compare product"
            className={`grid h-9 w-9 place-items-center rounded-full shadow transition ${
              isComparing(product._id) ? "bg-violet-600 text-white" : "bg-white/95 text-slate-600 hover:text-violet-600"
            }`}
          >
            <Scale size={17} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="pm-badge bg-violet-100 text-violet-700">{product.category}</span>
          <span className="text-xs font-semibold text-slate-400">{product.fileType}</span>
        </div>
        <Link href={`/products/${product._id}`}>
          <h3 className="pm-heading line-clamp-2 min-h-[3rem] text-[17px] font-bold leading-snug hover:text-violet-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-slate-500">
          by{" "}
          <Link href={`/sellers/${product.sellerId}`} className="font-medium text-violet-700 hover:underline">
            {product.sellerName}
          </Link>
        </p>
        <div className="mt-2 flex items-center gap-2">
          <Stars value={product.ratingAvg} size={15} />
          <span className="text-sm font-semibold">{Number(product.ratingAvg || 0).toFixed(1)}</span>
          <span className="text-sm text-slate-400">({product.ratingCount || 0})</span>
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline gap-2">
            <span className="pm-heading text-2xl font-extrabold text-violet-700">{formatPrice(price)}</span>
            {hasDiscount && (
              <span className="text-sm font-medium text-slate-400 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
          <div className="flex gap-2">
            <Link href={`/products/${product._id}`} className="pm-btn pm-btn-primary flex-1 !px-3 !py-2.5 text-sm">
              <Eye size={16} /> View Details
            </Link>
            <button onClick={handleCart} className="pm-btn pm-btn-outline !px-3 !py-2.5" aria-label="Add to cart">
              <ShoppingCart size={17} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
