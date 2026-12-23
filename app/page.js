"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Zap,
  Store,
  BadgeCheck,
  ArrowRight,
  LayoutTemplate,
  Palette,
  Code2,
  BookOpen,
  Presentation,
  ImageIcon,
  Search,
  CreditCard,
  Download,
  TrendingUp,
  Sparkles,
  Users,
  Star,
  DownloadCloud,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import ProductCard from "@/components/ProductCard";
import AiRecommender from "@/components/AiRecommender";
import FlashSale from "@/components/FlashSale";
import RecentlyViewed from "@/components/RecentlyViewed";
import {
  SectionHeading,
  MotionSection,
  Stars,
  Avatar,
  EmptyState,
  ProductSkeletonGrid,
} from "@/components/ui";

const ASSET_TYPES = [
  {
    icon: LayoutTemplate,
    label: "Website Templates",
    color: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/50",
  },
  {
    icon: Palette,
    label: "UI Kits",
    color: "from-pink-500 to-rose-500",
    glow: "shadow-pink-500/50",
  },
  {
    icon: Code2,
    label: "Source Code",
    color: "from-sky-500 to-blue-600",
    glow: "shadow-sky-500/50",
  },
  {
    icon: ImageIcon,
    label: "Graphics",
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/50",
  },
  {
    icon: BookOpen,
    label: "E-Books",
    color: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-500/50",
  },
  {
    icon: Presentation,
    label: "Presentations",
    color: "from-rose-500 to-red-500",
    glow: "shadow-rose-500/50",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState(null);
  const [trending, setTrending] = useState(null);
  const [recent, setRecent] = useState(null);
  const [creators, setCreators] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [f, t, r, c, rev, cats] = await Promise.all([
          apiFetch("/api/products/featured?limit=6", { auth: false }),
          apiFetch("/api/products/trending?limit=8", { auth: false }),
          apiFetch("/api/products/recent?limit=4", { auth: false }),
          apiFetch("/api/products/creators?limit=6", { auth: false }),
          apiFetch("/api/reviews/featured?limit=6", { auth: false }),
          apiFetch("/api/categories", { auth: false }),
        ]);
        setFeatured(f.data);
        setTrending(t.data);
        setRecent(r.data);
        setCreators(c.data);
        setReviews(rev.data);
        setCategories(cats.data);
      } catch (err) {
        setError(err.message);
        setFeatured([]);
        setTrending([]);
        setRecent([]);
        setCreators([]);
        setReviews([]);
      }
    }
    load();
  }, []);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-[#140e2a] text-white">
        <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-violet-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="pm-container relative grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="pm-badge border border-white/20 bg-white/10 px-4 py-1.5 text-violet-50 backdrop-blur">
              <span className="pm-pulse-dot h-2 w-2 rounded-full bg-emerald-400" />
              Multi-vendor digital marketplace
              <Sparkles size={14} className="text-amber-300" />
            </span>
            <h1 className="pm-heading mt-5 text-4xl font-black leading-[1.08] sm:text-5xl xl:text-6xl">
              Digital products by creators,{" "}
              <span className="relative inline-block bg-gradient-to-r from-amber-300 via-pink-400 to-fuchsia-400 bg-clip-text text-transparent">
                ready to download
                <svg
                  className="absolute -bottom-2 left-0 w-full text-amber-400/70"
                  viewBox="0 0 220 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C60 3 160 3 217 8"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              in minutes.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-violet-100/90">
              Discover website templates, UI kits, source-code packages,
              graphics, illustrations and e-books from independent creators —
              purchase securely and download instantly.
            </p>
            <div className="mt-8">
              <SearchBar large />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="pm-btn pm-btn-amber !rounded-full !px-7 !py-3.5"
              >
                Explore Products <ArrowRight size={18} />
              </Link>
              <Link
                href="/become-a-seller"
                className="pm-btn border border-white/30 bg-white/10 !rounded-full !px-7 !py-3.5 text-white backdrop-blur hover:border-white/50 hover:bg-white/20"
              >
                <Store size={18} /> Start Selling
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-2.5 text-sm font-medium text-violet-50">
              {[
                {
                  icon: ShieldCheck,
                  label: "Secure Stripe payments",
                  tone: "text-emerald-300",
                },
                {
                  icon: Zap,
                  label: "Instant download",
                  tone: "text-amber-300",
                },
                {
                  icon: Users,
                  label: "Independent creators",
                  tone: "text-sky-300",
                },
                {
                  icon: Star,
                  label: "Verified buyer reviews",
                  tone: "text-pink-300",
                },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 backdrop-blur"
                >
                  <item.icon size={16} className={item.tone} /> {item.label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Visual preview: creator storefront + digital asset types */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="relative"
          >
            <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-violet-500/30 via-fuchsia-500/15 to-amber-400/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.8rem] border border-white/20 bg-white/10 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="flex items-center gap-2 border-b border-white/12 bg-white/8 px-5 py-3.5">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-3 flex-1 truncate rounded-full bg-white/12 px-4 py-1 text-xs font-medium text-violet-100">
                  pixelmart — creator storefront
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
                      Creator earnings
                    </p>
                    <p className="pm-heading mt-1 text-3xl font-black">
                      90%{" "}
                      <span className="text-base font-semibold text-violet-200">
                        of every sale
                      </span>
                    </p>
                  </div>
                  <span className="pm-float grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xl shadow-orange-500/40">
                    <Wallet size={27} />
                  </span>
                </div>
                <div
                  className="mt-5 flex h-24 items-end gap-2"
                  aria-hidden="true"
                >
                  {[38, 55, 44, 68, 58, 82, 72, 96, 86, 100].map((h, i) => (
                    <motion.span
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{
                        duration: 0.7,
                        delay: 0.35 + i * 0.06,
                        ease: "easeOut",
                      }}
                      className={`flex-1 rounded-t-lg ${
                        i === 9
                          ? "bg-gradient-to-t from-amber-500 to-amber-300"
                          : "bg-gradient-to-t from-violet-600/70 to-fuchsia-400/80"
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  {[
                    { icon: DownloadCloud, label: "Instant delivery" },
                    { icon: ShieldCheck, label: "Verified payment" },
                    { icon: TrendingUp, label: "Sales analytics" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/12 bg-white/8 px-2 py-3"
                    >
                      <item.icon size={19} className="mx-auto text-amber-300" />
                      <p className="mt-1.5 text-[11px] font-semibold leading-tight text-violet-100">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative mt-4 grid grid-cols-3 gap-3 sm:gap-4">
              {ASSET_TYPES.map((asset, i) => (
                <motion.div
                  key={asset.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 + i * 0.07 }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur transition-colors hover:border-white/35 hover:bg-white/15 sm:p-5"
                >
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${asset.color} ${asset.glow}`}
                  >
                    <asset.icon size={22} />
                  </span>
                  <p className="mt-3 break-words text-[13px] font-semibold leading-snug sm:text-[15px]">
                    {asset.label}
                  </p>
                  <p className="mt-0.5 hidden text-xs text-violet-200 sm:block">
                    Instant delivery
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      {categories.length > 0 && (
        <section className="pm-container pt-16">
          <MotionSection>
            <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.22em] text-violet-500">
              Browse by category
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/explore?category=${encodeURIComponent(cat.name)}`}
                  className="group inline-flex items-center gap-2.5 rounded-full border border-violet-200/80 bg-white py-2.5 pl-5 pr-2.5 font-semibold text-slate-700 shadow-sm shadow-violet-100 transition duration-300 hover:-translate-y-0.5 hover:border-violet-500 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 hover:text-white hover:shadow-xl hover:shadow-violet-300/60"
                >
                  {cat.name}
                  <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-extrabold text-violet-700 transition group-hover:bg-white/25 group-hover:text-white">
                    {cat.productCount}
                  </span>
                </Link>
              ))}
            </div>
          </MotionSection>
        </section>
      )}

      {error && (
        <section className="pm-container pt-14">
          <EmptyState
            title="Products could not be loaded"
            message={`${error} Once the server is running and seeded, live products will appear here.`}
          />
        </section>
      )}

      {/* ---------- Flash sale (hidden when none is live) ---------- */}
      <FlashSale />

      {/* ---------- Featured products (6, from MongoDB) ---------- */}
      <section className="pm-container pt-20">
        <SectionHeading
          eyebrow="Hand-picked quality"
          title="Featured Products"
          subtitle="Top-rated approved products from our creators, updated live from the marketplace."
        />
        {featured === null ? (
          <ProductSkeletonGrid count={6} />
        ) : featured.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          !error && (
            <EmptyState
              title="No featured products yet"
              message="Approved products will appear here."
            />
          )
        )}
        <div className="mt-10 text-center">
          <Link
            href="/explore"
            className="pm-btn pm-btn-outline !rounded-full !px-7 !py-3"
          >
            View All Products <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* ---------- AI recommendation ---------- */}
      <section className="pm-container pt-20">
        <MotionSection>
          <AiRecommender />
        </MotionSection>
      </section>

      {/* ---------- Trending ---------- */}
      <section className="mt-24 border-y border-violet-100 bg-white/70 py-20 backdrop-blur">
        <div className="pm-container">
          <SectionHeading
            eyebrow="Most popular"
            title="Trending Products"
            subtitle="Ranked by real sales on PixelMart — what buyers are downloading right now."
          />
          {trending === null ? (
            <ProductSkeletonGrid count={8} />
          ) : trending.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {trending.map((product) => (
                <ProductCard key={product._id} product={product} showSales />
              ))}
            </div>
          ) : (
            !error && (
              <EmptyState
                title="Nothing trending yet"
                message="Sales will push products into this section."
              />
            )
          )}
        </div>
      </section>

      {/* ---------- Featured creators ---------- */}
      <section className="relative mt-24 overflow-hidden bg-[#17122b] py-20 text-white">
        <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-violet-600/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="pm-container relative [&_h2]:text-white [&_p]:text-violet-100/85">
          <SectionHeading
            eyebrow="Meet the makers"
            title="Featured Creators"
            subtitle="Independent sellers publishing templates, code, design assets and books on PixelMart."
          />
          {creators === null ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="pm-skeleton h-44" />
              ))}
            </div>
          ) : creators.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {creators.map((creator) => (
                <MotionSection key={creator.sellerId}>
                  <Link
                    href={`/sellers/${creator.sellerId}`}
                    className="group block h-full rounded-[1.5rem] border border-white/15 bg-white/8 p-6 shadow-xl shadow-black/20 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-white/35 hover:bg-white/12"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar
                        src={creator.image}
                        name={creator.name}
                        size="h-16 w-16"
                      />
                      <div>
                        <h3 className="pm-heading flex items-center gap-1.5 text-lg font-bold">
                          {creator.name}{" "}
                          <BadgeCheck size={18} className="text-violet-600" />
                        </h3>
                        <p className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold">
                          <span className="rounded-full bg-white/12 px-2.5 py-1 text-violet-100">
                            {creator.productCount} product
                            {creator.productCount === 1 ? "" : "s"}
                          </span>
                          <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-amber-200">
                            {creator.totalSales} sales
                          </span>
                        </p>
                      </div>
                    </div>
                    {creator.bio && (
                      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-violet-100/85">
                        {creator.bio}
                      </p>
                    )}
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 transition group-hover:gap-2.5">
                      View store <ArrowRight size={15} />
                    </span>
                  </Link>
                </MotionSection>
              ))}
            </div>
          ) : (
            !error && (
              <EmptyState
                title="No creators yet"
                message="Approved sellers will be featured here."
              />
            )
          )}
        </div>
      </section>

      {/* ---------- Why choose PixelMart ---------- */}
      <section className="pm-container pt-20">
        <SectionHeading
          eyebrow="Why PixelMart"
          title="Built for buyers and creators"
          subtitle="Every product is reviewed before it goes live, and every purchase is protected."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              tone: "from-emerald-500 to-teal-600 shadow-emerald-300/60",
              title: "Secure Purchases",
              text: "Payments are processed and verified by our backend through Stripe. Orders are never marked paid without gateway verification.",
            },
            {
              icon: Zap,
              tone: "from-amber-500 to-orange-500 shadow-orange-300/60",
              title: "Instant Downloads",
              text: "Your files unlock immediately after payment and stay available in your buyer dashboard whenever you need them.",
            },
            {
              icon: Store,
              tone: "from-violet-600 to-fuchsia-500 shadow-violet-300/60",
              title: "Creator-Friendly Selling",
              text: "Sellers keep 90% of every sale with clear commission reporting, sales charts and product analytics.",
            },
            {
              icon: BadgeCheck,
              tone: "from-sky-500 to-blue-600 shadow-sky-300/60",
              title: "Transparent Products",
              text: "File type, size, previews, ratings and verified buyer reviews are shown before you spend a cent.",
            },
          ].map((item, i) => (
            <MotionSection key={item.title} delay={i * 0.08}>
              <div className="pm-card pm-card-hover group relative h-full overflow-hidden p-6">
                <span
                  aria-hidden="true"
                  className="pm-heading pointer-events-none absolute -right-1 top-2 text-6xl font-black text-violet-100/80 transition group-hover:text-violet-200/90"
                >
                  0{i + 1}
                </span>
                <span
                  className={`relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110 ${item.tone}`}
                >
                  <item.icon size={27} />
                </span>
                <h3 className="pm-heading mt-5 text-lg font-bold">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {item.text}
                </p>
              </div>
            </MotionSection>
          ))}
        </div>
      </section>

      {/* ---------- Customer reviews ---------- */}
      <section className="pm-container pt-20">
        <SectionHeading
          eyebrow="Verified buyers"
          title="Customer Reviews"
          subtitle="Real reviews from customers who purchased and downloaded these products."
        />
        {reviews === null ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="pm-skeleton h-52" />
            ))}
          </div>
        ) : reviews.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((review) => (
              <MotionSection key={review._id}>
                <article className="pm-card pm-card-hover relative flex h-full flex-col overflow-hidden p-6">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400"
                  />
                  <span
                    aria-hidden="true"
                    className="pm-heading pointer-events-none absolute right-4 top-3 text-6xl font-black leading-none text-violet-100"
                  >
                    &rdquo;
                  </span>
                  <Stars value={review.rating} />
                  <p className="relative mt-4 flex-1 leading-relaxed text-slate-600">
                    “{review.comment}”
                  </p>
                  <div className="mt-5 flex items-center gap-3 border-t border-violet-50 pt-4">
                    <Avatar
                      src={review.reviewerImage}
                      name={review.reviewerName}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {review.reviewerName}
                      </p>
                      <Link
                        href={`/products/${review.productId}`}
                        className="block truncate text-sm text-violet-700 hover:underline"
                      >
                        {review.productName}
                      </Link>
                    </div>
                  </div>
                </article>
              </MotionSection>
            ))}
          </div>
        ) : (
          !error && (
            <EmptyState
              title="No reviews yet"
              message="Verified purchase reviews will appear here."
            />
          )
        )}
      </section>

      {/* ---------- Recently added (extra section) ---------- */}
      <section className="pm-container pt-20">
        <SectionHeading
          eyebrow="Fresh drops"
          title="Recently Added Products"
          subtitle="The newest approved products from our creators."
        />
        {recent === null ? (
          <ProductSkeletonGrid count={4} />
        ) : recent.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          !error && (
            <EmptyState
              title="No products yet"
              message="New products will show up here first."
            />
          )
        )}
      </section>

      {/* ---------- Recently viewed (hidden when empty) ---------- */}
      <RecentlyViewed />

      {/* ---------- How it works (extra section) ---------- */}
      <section className="pm-container pt-20">
        <div className="pm-card overflow-hidden shadow-2xl shadow-violet-200/50">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12">
              <span className="pm-badge bg-violet-100 text-violet-700">
                How it works
              </span>
              <h2 className="pm-heading mt-4 text-3xl font-extrabold">
                From discovery to download in three steps
              </h2>
              <div className="mt-8 space-y-6">
                {[
                  {
                    icon: Search,
                    title: "Discover",
                    text: "Search, filter by category, price, rating and file type — or ask the AI finder.",
                  },
                  {
                    icon: CreditCard,
                    title: "Purchase securely",
                    text: "Check out with Stripe. Your order summary shows subtotal, discount and final amount.",
                  },
                  {
                    icon: Download,
                    title: "Download instantly",
                    text: "Files unlock in your dashboard right after payment verification. Re-download anytime.",
                  },
                ].map((step, i) => (
                  <div key={step.title} className="flex gap-4">
                    <span className="pm-gradient grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-lg shadow-violet-300/60">
                      <step.icon size={22} />
                    </span>
                    <div>
                      <h3 className="font-bold">
                        {i + 1}. {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        {step.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pm-gradient relative flex flex-col justify-center overflow-hidden p-8 text-white sm:p-12">
              <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/25 blur-3xl" />
              <Store size={44} className="relative text-amber-300" />
              <h3 className="pm-heading relative mt-5 text-3xl font-extrabold">
                Sell your work on PixelMart
              </h3>
              <p className="relative mt-3 leading-relaxed text-violet-100">
                Apply as a seller, publish your templates, code or designs, and
                earn 90% on every sale with real-time sales and earnings
                analytics.
              </p>
              <Link
                href="/become-a-seller"
                className="pm-btn pm-btn-amber relative mt-7 self-start !rounded-full !px-7 !py-3.5"
              >
                Become a Seller <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
