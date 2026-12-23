"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Heart,
  Scale,
  ShoppingCart,
  Eye,
  Flame,
  Zap,
  BadgeCheck,
} from "lucide-react";
import { useAuth, useCart } from "./Providers";
import { apiFetch } from "@/lib/api";
import {
  formatPrice,
  effectivePrice,
  isFlashActive,
  formatTimeLeft,
} from "@/lib/utils";
import { Stars } from "./ui";

export default function ProductCard({ product, showSales = false }) {
  const { user, sessionUser } = useAuth();
  const { addToCart, toggleCompare, isComparing } = useCart();
  const router = useRouter();
  const price = effectivePrice(product);
  const flashActive = isFlashActive(product);
  const hasDiscount = price > 0 && price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;

  async function handleWishlist(e) {
    e.preventDefault();
    if (!sessionUser) {
      toast.error("Please log in to use the wishlist.");
      router.push(`/login?callback=/products/${product._id}`);
      return;
    }
    try {
      await apiFetch(`/api/users/me/wishlist/${product._id}`, {
        method: "POST",
      });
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
      className="pm-card pm-card-hover group flex h-full flex-col overflow-hidden"
    >
      <div className="relative overflow-hidden">
        <Link href={`/products/${product._id}`} aria-label={product.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover transition duration-700 ease-out group-hover:scale-110"
            loading="lazy"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17122b]/55 via-transparent to-transparent opacity-80 transition duration-500 group-hover:opacity-100" />
        </Link>
        {flashActive ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-3 py-1 text-xs font-extrabold text-white shadow-lg shadow-rose-500/40">
            <Zap size={13} className="fill-white" /> FLASH SALE -{discountPercent}%
          </span>
        ) : (
          hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-3 py-1 text-xs font-extrabold text-white shadow-lg shadow-rose-500/40">
              -{discountPercent}% OFF
            </span>
          )
        )}
        <span className="absolute bottom-3 right-3 rounded-full border border-white/40 bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur-md">
          {product.fileType}
        </span>
        {showSales && product.totalSales > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
            <Flame size={13} className="text-amber-400" /> {product.totalSales}{" "}
            sold
          </span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            onClick={handleWishlist}
            aria-label="Add to wishlist"
            title="Add to wishlist"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-slate-600 shadow-lg shadow-black/10 backdrop-blur transition hover:scale-110 hover:text-rose-500"
          >
            <Heart size={17} />
          </button>
          <button
            onClick={handleCompare}
            aria-label="Compare product"
            title="Compare product"
            className={`grid h-9 w-9 place-items-center rounded-full shadow-lg shadow-black/10 backdrop-blur transition hover:scale-110 ${
              isComparing(product._id)
                ? "bg-violet-600 text-white"
                : "bg-white/95 text-slate-600 hover:text-violet-600"
            }`}
          >
            <Scale size={17} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="pm-badge whitespace-nowrap border border-violet-200/70 bg-violet-50 text-violet-700">
            {product.category}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
            <Stars value={product.ratingAvg} size={13} />
            {Number(product.ratingAvg || 0).toFixed(1)}
            <span className="font-medium text-amber-500">
              ({product.ratingCount || 0})
            </span>
          </span>
        </div>
        <Link href={`/products/${product._id}`}>
          <h3 className="pm-heading line-clamp-2 min-h-[3rem] text-[17px] font-bold leading-snug transition group-hover:text-violet-700">
            {product.name}
          </h3>
        </Link>
        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
            {product.shortDescription}
          </p>
        )}
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
          <span className="pm-gradient grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white">
            {(product.sellerName || "P").trim().charAt(0).toUpperCase()}
          </span>
          <Link
            href={`/sellers/${product.sellerId}`}
            className="inline-flex min-w-0 items-center gap-1 truncate font-semibold text-slate-700 transition hover:text-violet-700"
          >
            <span className="truncate">{product.sellerName}</span>
            <BadgeCheck size={15} className="shrink-0 text-violet-600" />
          </Link>
        </p>

        <div className="mt-auto pt-5">
          <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2 border-t border-dashed border-violet-100 pt-4">
            <div className="flex items-baseline gap-2">
              <span className="pm-heading pm-gradient-text text-[1.7rem] font-black leading-none">
                {formatPrice(price)}
              </span>
              {hasDiscount && (
                <span className="text-sm font-medium text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            {flashActive ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                <Zap size={13} className="fill-rose-500 text-rose-500" /> Ends
                in {formatTimeLeft(product.flashEndsAt)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <Zap size={13} className="fill-emerald-500 text-emerald-500" />{" "}
                Instant download
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <Link
              href={`/products/${product._id}`}
              className="pm-btn pm-btn-primary flex-1 !rounded-xl !px-3 !py-2.5 text-sm"
            >
              <Eye size={16} /> View Details
            </Link>
            <button
              onClick={handleCart}
              className="pm-btn pm-btn-amber !rounded-xl !px-3.5 !py-2.5"
              aria-label="Add to cart"
              title="Add to cart"
            >
              <ShoppingCart size={17} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
