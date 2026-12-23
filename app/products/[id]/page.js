"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShoppingCart,
  Zap,
  Heart,
  Scale,
  ShieldCheck,
  Download,
  FileArchive,
  HardDrive,
  CalendarClock,
  Tag,
  BadgeCheck,
  Pencil,
  Trash2,
  Star,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  formatPrice,
  formatDate,
  effectivePrice,
  isFlashActive,
  formatTimeLeft,
} from "@/lib/utils";
import { useAuth, useCart } from "@/components/Providers";
import ProductCard from "@/components/ProductCard";
import ProductQA from "@/components/ProductQA";
import { RECENTLY_VIEWED_KEY } from "@/components/RecentlyViewed";
import {
  Stars,
  Avatar,
  EmptyState,
  Spinner,
  SectionHeading,
} from "@/components/ui";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, sessionUser } = useAuth();
  const { addToCart, toggleCompare, isComparing, isInCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(
    async (initial = false) => {
      if (initial) setLoading(true);
      try {
        const [productRes, reviewRes] = await Promise.all([
          apiFetch(`/api/products/${id}`),
          apiFetch(`/api/reviews/product/${id}?limit=20`, { auth: false }),
        ]);
        setProduct(productRes.data);
        setRelated(productRes.related || []);
        setActiveImage((prev) => prev || productRes.data.thumbnail);
        setReviews(reviewRes.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    setActiveImage("");
    load(true);
  }, [load]);

  // Remember this product for the home page "Recently Viewed" section.
  // Store exactly the fields ProductCard needs so it can render as-is.
  useEffect(() => {
    if (!product?._id) return;
    try {
      const entry = {
        _id: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        category: product.category,
        fileType: product.fileType,
        shortDescription: product.shortDescription,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        price: product.price,
        discountPrice: product.discountPrice,
        flashPrice: product.flashPrice,
        flashEndsAt: product.flashEndsAt,
        ratingAvg: product.ratingAvg,
        ratingCount: product.ratingCount,
        totalSales: product.totalSales,
      };
      const existing = JSON.parse(
        localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]",
      );
      const rest = (Array.isArray(existing) ? existing : []).filter(
        (item) => item && String(item._id) !== String(product._id),
      );
      localStorage.setItem(
        RECENTLY_VIEWED_KEY,
        JSON.stringify([entry, ...rest].slice(0, 8)),
      );
    } catch (_) {
      /* storage unavailable — recently viewed is best-effort */
    }
  }, [product]);

  if (loading) return <Spinner label="Loading product..." />;
  if (error || !product) {
    return (
      <div className="pm-container py-16">
        <EmptyState
          title="Product not found"
          message={
            error ||
            "This product may have been removed or is not approved yet."
          }
          action={
            <Link href="/explore" className="pm-btn pm-btn-primary">
              Explore Products
            </Link>
          }
        />
      </div>
    );
  }

  const price = effectivePrice(product);
  const flashActive = isFlashActive(product);
  const hasDiscount = price > 0 && price < product.price;
  const myReview = user
    ? reviews.find((r) => String(r.buyerId) === String(user._id))
    : null;
  const isOwnProduct = user && String(product.sellerId) === String(user._id);
  const gallery = [product.thumbnail, ...(product.previewImages || [])].filter(
    Boolean,
  );

  function requireLogin(next) {
    if (!sessionUser) {
      toast.error("Please log in to purchase this product.");
      router.push(`/login?callback=/products/${product._id}`);
      return false;
    }
    return true;
  }

  function handleAddToCart() {
    if (!requireLogin()) return;
    if (addToCart(product)) toast.success("Added to cart.");
    else toast.error("This product is already in your cart.");
  }

  function handleBuyNow() {
    if (!requireLogin()) return;
    if (!isInCart(product._id)) addToCart(product);
    router.push("/checkout");
  }

  async function handleWishlist() {
    if (!requireLogin()) return;
    try {
      await apiFetch(`/api/users/me/wishlist/${product._id}`, {
        method: "POST",
      });
      toast.success("Added to your wishlist.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  function handleCompare() {
    const result = toggleCompare(product);
    if (result === "added")
      toast.success(
        "Added to comparison. Open the compare page from the navbar.",
      );
    else if (result === "removed") toast.success("Removed from comparison.");
    else toast.error("You can compare up to 3 products.");
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short review.");
      return;
    }
    setSubmittingReview(true);
    try {
      if (myReview) {
        await apiFetch(`/api/reviews/${myReview._id}`, {
          method: "PUT",
          body: { rating, comment },
        });
        toast.success("Your review has been updated.");
      } else {
        await apiFetch("/api/reviews", {
          method: "POST",
          body: { productId: product._id, rating, comment },
        });
        toast.success("Thank you! Your review is live.");
      }
      setComment("");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview() {
    if (!myReview) return;
    try {
      await apiFetch(`/api/reviews/${myReview._id}`, { method: "DELETE" });
      toast.success("Your review has been deleted.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="pm-container py-12">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-violet-700">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/explore" className="hover:text-violet-700">
          Explore
        </Link>{" "}
        /{" "}
        <Link
          href={`/explore?category=${encodeURIComponent(product.category)}`}
          className="hover:text-violet-700"
        >
          {product.category}
        </Link>{" "}
        / <span className="font-medium text-slate-800">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* Gallery */}
        <div>
          <div className="pm-card group relative overflow-hidden shadow-2xl shadow-violet-200/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={product.name}
              className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17122b]/35 via-transparent to-transparent" />
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  onClick={() => setActiveImage(img)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    activeImage === img
                      ? "border-violet-600"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`${product.name} preview ${i + 1}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="pm-card mt-8 p-6 sm:p-8">
            <h2 className="pm-heading text-2xl font-bold">
              About this product
            </h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-600">
              {product.description}
            </p>
            {product.tags?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="pm-badge bg-violet-50 text-violet-700 hover:bg-violet-100"
                  >
                    <Tag size={12} /> {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Purchase panel */}
        <div>
          <div className="lg:sticky lg:top-32">
            <span className="pm-badge bg-violet-100 text-violet-700">
              {product.category}
            </span>
            <h1 className="pm-heading mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 leading-relaxed text-slate-500">
              {product.shortDescription}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="flex items-center gap-2">
                <Stars value={product.ratingAvg} />
                <strong>{Number(product.ratingAvg || 0).toFixed(1)}</strong>
                <span className="text-slate-400">
                  ({product.ratingCount || 0} reviews)
                </span>
              </span>
              <span className="text-slate-500">
                {product.totalSales || 0} sales
              </span>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Sold by{" "}
              <Link
                href={`/sellers/${product.sellerId}`}
                className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline"
              >
                {product.sellerName} <BadgeCheck size={15} />
              </Link>
            </p>

            <div className="pm-card relative mt-6 overflow-hidden p-6 shadow-2xl shadow-violet-200/50">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400"
              />
              <div className="flex items-baseline gap-3">
                <span className="pm-heading pm-gradient-text text-4xl font-black">
                  {formatPrice(price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="pm-badge bg-rose-100 text-rose-600">
                      Save{" "}
                      {Math.round(
                        ((product.price - price) / product.price) * 100,
                      )}
                      %
                    </span>
                  </>
                )}
              </div>
              {flashActive && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-3.5 py-1.5 text-sm font-bold text-white shadow-lg shadow-rose-500/30">
                  <Zap size={15} className="fill-white" /> Flash sale — ends
                  in {formatTimeLeft(product.flashEndsAt)}
                </p>
              )}

              <dl className="mt-5 space-y-2.5 border-t border-violet-50 pt-5 text-sm">
                <div className="flex justify-between">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <FileArchive size={16} /> File type
                  </dt>
                  <dd className="font-semibold">{product.fileType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <HardDrive size={16} /> File size
                  </dt>
                  <dd className="font-semibold">{product.fileSize}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Download size={16} /> Delivery
                  </dt>
                  <dd className="font-semibold">Instant download</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <CalendarClock size={16} /> Last updated
                  </dt>
                  <dd className="font-semibold">
                    {formatDate(product.updatedAt || product.createdAt)}
                  </dd>
                </div>
              </dl>

              {isOwnProduct ? (
                <p className="mt-6 rounded-xl bg-violet-50 px-4 py-3 text-sm font-medium text-violet-800">
                  This is your own product. Manage it from your Seller
                  Dashboard.
                </p>
              ) : (
                <>
                  <button
                    onClick={handleBuyNow}
                    className="pm-btn pm-btn-amber mt-6 w-full !py-3.5 text-base"
                  >
                    <Zap size={19} /> Buy Now
                  </button>
                  <button
                    onClick={handleAddToCart}
                    className="pm-btn pm-btn-primary mt-3 w-full !py-3.5 text-base"
                  >
                    <ShoppingCart size={19} />{" "}
                    {isInCart(product._id) ? "Already in Cart" : "Add to Cart"}
                  </button>
                </>
              )}

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  onClick={handleWishlist}
                  className="pm-btn pm-btn-outline !py-2.5 text-sm"
                >
                  <Heart size={16} /> Wishlist
                </button>
                <button
                  onClick={handleCompare}
                  className={`pm-btn !py-2.5 text-sm ${isComparing(product._id) ? "pm-btn-primary" : "pm-btn-outline"}`}
                >
                  <Scale size={16} /> Compare
                </button>
              </div>

              <p className="mt-5 flex items-start gap-2 text-sm text-slate-500">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                Secure Stripe checkout. Your download unlocks only after payment
                verification, and stays in your dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="pm-heading text-2xl font-bold">
            Customer Reviews{" "}
            <span className="text-slate-400">({reviews.length})</span>
          </h2>
          {reviews.length ? (
            <div className="mt-6 space-y-4">
              {reviews.map((review) => (
                <article key={review._id} className="pm-card p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={review.reviewerImage}
                        name={review.reviewerName}
                      />
                      <div>
                        <p className="font-semibold">{review.reviewerName}</p>
                        <p className="text-sm text-slate-400">
                          Verified purchase · {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Stars value={review.rating} size={15} />
                  </div>
                  <p className="mt-4 leading-relaxed text-slate-600">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                title="No reviews yet"
                message="Be the first verified buyer to review this product."
              />
            </div>
          )}
        </div>

        <div className="pm-card h-fit p-6">
          <h3 className="pm-heading text-lg font-bold">
            {myReview ? "Update your review" : "Write a review"}
          </h3>
          {!sessionUser ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Only verified purchasers can review.{" "}
              <Link
                href={`/login?callback=/products/${product._id}`}
                className="font-semibold text-violet-700 hover:underline"
              >
                Log in
              </Link>{" "}
              after buying this product.
            </p>
          ) : isOwnProduct ? (
            <p className="mt-3 text-sm text-slate-500">
              Sellers cannot review their own products.
            </p>
          ) : (
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <span className="pm-label">Your rating</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} stars`}
                      className="p-0.5"
                    >
                      <Star
                        size={28}
                        className={
                          value <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="pm-label" htmlFor="review-comment">
                  Your review
                </label>
                <textarea
                  id="review-comment"
                  className="pm-input min-h-28"
                  placeholder={
                    myReview
                      ? myReview.comment
                      : "What did you like about this product?"
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="pm-btn pm-btn-primary w-full"
              >
                {submittingReview ? (
                  "Saving..."
                ) : myReview ? (
                  <>
                    <Pencil size={16} /> Update Review
                  </>
                ) : (
                  "Submit Review"
                )}
              </button>
              {myReview && (
                <button
                  type="button"
                  onClick={handleDeleteReview}
                  className="pm-btn pm-btn-outline w-full text-rose-600"
                >
                  <Trash2 size={16} /> Delete My Review
                </button>
              )}
              <p className="text-xs leading-relaxed text-slate-400">
                One review per purchased product. If you have not bought it yet,
                the server will ask you to purchase first.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* Questions & answers */}
      <ProductQA product={product} />

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <SectionHeading
            eyebrow="Keep exploring"
            title="Related Products"
            center={false}
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
