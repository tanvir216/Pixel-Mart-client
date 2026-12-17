"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck, Zap, Store, BadgeCheck, ArrowRight, LayoutTemplate, Palette,
  Code2, BookOpen, Presentation, ImageIcon, Search, CreditCard, Download,
  TrendingUp, Sparkles, Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import ProductCard from "@/components/ProductCard";
import AiRecommender from "@/components/AiRecommender";
import { SectionHeading, MotionSection, Stars, Avatar, EmptyState, ProductSkeletonGrid } from "@/components/ui";

const ASSET_TYPES = [
  { icon: LayoutTemplate, label: "Website Templates", color: "bg-violet-500" },
  { icon: Palette, label: "UI Kits", color: "bg-pink-500" },
  { icon: Code2, label: "Source Code", color: "bg-sky-500" },
  { icon: ImageIcon, label: "Graphics", color: "bg-amber-500" },
  { icon: BookOpen, label: "E-Books", color: "bg-emerald-500" },
  { icon: Presentation, label: "Presentations", color: "bg-rose-500" },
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
      <section className="relative overflow-hidden bg-[#17122b] text-white">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet-600/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="pm-container relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="pm-badge bg-white/12 text-violet-100">
              <Sparkles size={14} className="text-amber-300" /> Multi-vendor digital marketplace
            </span>
            <h1 className="pm-heading mt-5 text-4xl font-black leading-[1.08] sm:text-5xl xl:text-6xl">
              Digital products by creators,{" "}
              <span className="bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
                ready to download
              </span>{" "}
              in minutes.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-violet-100/90">
              Discover website templates, UI kits, source-code packages, graphics, illustrations
              and e-books from independent creators — purchase securely and download instantly.
            </p>
            <div className="mt-8">
              <SearchBar large />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/explore" className="pm-btn pm-btn-amber !px-7 !py-3.5">
                Explore Products <ArrowRight size={18} />
              </Link>
              <Link href="/become-a-seller" className="pm-btn border border-white/30 bg-white/10 !px-7 !py-3.5 text-white hover:bg-white/20">
                <Store size={18} /> Start Selling
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm text-violet-100">
              <span className="flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-300" /> Secure payments</span>
              <span className="flex items-center gap-2"><Zap size={17} className="text-amber-300" /> Instant download</span>
              <span className="flex items-center gap-2"><Users size={17} className="text-sky-300" /> Independent creators</span>
            </div>
          </motion.div>

          {/* Visual preview of digital asset types */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3"
          >
            {ASSET_TYPES.map((asset, i) => (
              <motion.div
                key={asset.label}
                animate={{ y: [0, i % 2 === 0 ? -8 : 8, 0] }}
                transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur"
              >
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${asset.color} text-white shadow-lg`}>
                  <asset.icon size={24} />
                </span>
                <p className="mt-4 font-semibold leading-snug">{asset.label}</p>
                <p className="mt-1 text-sm text-violet-200">Instant delivery</p>
              </motion.div>
            ))}
            <div className="col-span-2 rounded-3xl border border-amber-300/40 bg-amber-400/15 p-5 sm:col-span-3">
              <p className="flex items-center gap-2 font-semibold text-amber-200">
                <TrendingUp size={19} /> Creators keep 90% of every sale
              </p>
              <p className="mt-1 text-sm text-amber-100/85">
                Transparent 10% platform commission, real sales analytics and earnings reports.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      {categories.length > 0 && (
        <section className="pm-container pt-14">
          <MotionSection>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/explore?category=${encodeURIComponent(cat.name)}`}
                  className="pm-btn pm-btn-outline !rounded-full"
                >
                  {cat.name}
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700">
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
          !error && <EmptyState title="No featured products yet" message="Approved products will appear here." />
        )}
        <div className="mt-10 text-center">
          <Link href="/explore" className="pm-btn pm-btn-outline !px-7 !py-3">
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
      <section className="pm-container pt-20">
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
          !error && <EmptyState title="Nothing trending yet" message="Sales will push products into this section." />
        )}
      </section>

      {/* ---------- Featured creators ---------- */}
      <section className="mt-20 bg-white py-20">
        <div className="pm-container">
          <SectionHeading
            eyebrow="Meet the makers"
            title="Featured Creators"
            subtitle="Independent sellers publishing templates, code, design assets and books on PixelMart."
          />
          {creators === null ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => <div key={i} className="pm-skeleton h-44" />)}
            </div>
          ) : creators.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {creators.map((creator) => (
                <MotionSection key={creator.sellerId}>
                  <Link href={`/sellers/${creator.sellerId}`} className="pm-card block h-full p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-100">
                    <div className="flex items-center gap-4">
                      <Avatar src={creator.image} name={creator.name} size="h-16 w-16" />
                      <div>
                        <h3 className="pm-heading flex items-center gap-1.5 text-lg font-bold">
                          {creator.name} <BadgeCheck size={18} className="text-violet-600" />
                        </h3>
                        <p className="text-sm text-slate-500">
                          {creator.productCount} published product{creator.productCount === 1 ? "" : "s"} · {creator.totalSales} sales
                        </p>
                      </div>
                    </div>
                    {creator.bio && <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-slate-500">{creator.bio}</p>}
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700">
                      View store <ArrowRight size={15} />
                    </span>
                  </Link>
                </MotionSection>
              ))}
            </div>
          ) : (
            !error && <EmptyState title="No creators yet" message="Approved sellers will be featured here." />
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
            { icon: ShieldCheck, tone: "bg-emerald-100 text-emerald-700", title: "Secure Purchases", text: "Payments are processed and verified by our backend through Stripe. Orders are never marked paid without gateway verification." },
            { icon: Zap, tone: "bg-amber-100 text-amber-700", title: "Instant Downloads", text: "Your files unlock immediately after payment and stay available in your buyer dashboard whenever you need them." },
            { icon: Store, tone: "bg-violet-100 text-violet-700", title: "Creator-Friendly Selling", text: "Sellers keep 90% of every sale with clear commission reporting, sales charts and product analytics." },
            { icon: BadgeCheck, tone: "bg-sky-100 text-sky-700", title: "Transparent Products", text: "File type, size, previews, ratings and verified buyer reviews are shown before you spend a cent." },
          ].map((item, i) => (
            <MotionSection key={item.title} delay={i * 0.08}>
              <div className="pm-card h-full p-6">
                <span className={`grid h-14 w-14 place-items-center rounded-2xl ${item.tone}`}>
                  <item.icon size={27} />
                </span>
                <h3 className="pm-heading mt-5 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.text}</p>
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
            {[1, 2, 3].map((i) => <div key={i} className="pm-skeleton h-52" />)}
          </div>
        ) : reviews.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((review) => (
              <MotionSection key={review._id}>
                <article className="pm-card flex h-full flex-col p-6">
                  <Stars value={review.rating} />
                  <p className="mt-4 flex-1 leading-relaxed text-slate-600">“{review.comment}”</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-violet-50 pt-4">
                    <Avatar src={review.reviewerImage} name={review.reviewerName} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{review.reviewerName}</p>
                      <Link href={`/products/${review.productId}`} className="block truncate text-sm text-violet-700 hover:underline">
                        {review.productName}
                      </Link>
                    </div>
                  </div>
                </article>
              </MotionSection>
            ))}
          </div>
        ) : (
          !error && <EmptyState title="No reviews yet" message="Verified purchase reviews will appear here." />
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
          !error && <EmptyState title="No products yet" message="New products will show up here first." />
        )}
      </section>

      {/* ---------- How it works (extra section) ---------- */}
      <section className="pm-container pt-20">
        <div className="pm-card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12">
              <span className="pm-badge bg-violet-100 text-violet-700">How it works</span>
              <h2 className="pm-heading mt-4 text-3xl font-extrabold">From discovery to download in three steps</h2>
              <div className="mt-8 space-y-6">
                {[
                  { icon: Search, title: "Discover", text: "Search, filter by category, price, rating and file type — or ask the AI finder." },
                  { icon: CreditCard, title: "Purchase securely", text: "Check out with Stripe. Your order summary shows subtotal, discount and final amount." },
                  { icon: Download, title: "Download instantly", text: "Files unlock in your dashboard right after payment verification. Re-download anytime." },
                ].map((step, i) => (
                  <div key={step.title} className="flex gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                      <step.icon size={22} />
                    </span>
                    <div>
                      <h3 className="font-bold">{i + 1}. {step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pm-gradient flex flex-col justify-center p-8 text-white sm:p-12">
              <Store size={44} className="text-amber-300" />
              <h3 className="pm-heading mt-5 text-3xl font-extrabold">Sell your work on PixelMart</h3>
              <p className="mt-3 leading-relaxed text-violet-100">
                Apply as a seller, publish your templates, code or designs, and earn 90% on every
                sale with real-time sales and earnings analytics.
              </p>
              <Link href="/become-a-seller" className="pm-btn pm-btn-amber mt-7 self-start !px-7 !py-3.5">
                Become a Seller <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
