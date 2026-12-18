"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { FILE_TYPES } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import {
  EmptyState,
  Pagination,
  ProductSkeletonGrid,
  Stars,
} from "@/components/ui";

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState(null);
  const [meta, setMeta] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "recent";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const fileType = searchParams.get("fileType") || "all";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(q);
  useEffect(() => setSearchInput(q), [q]);

  useEffect(() => {
    apiFetch("/api/categories", { auth: false })
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setProducts(null);
      setError("");
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category !== "all") params.set("category", category);
      if (sort) params.set("sort", sort);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (rating) params.set("rating", rating);
      if (fileType !== "all") params.set("fileType", fileType);
      params.set("page", page);
      params.set("limit", 12);
      try {
        const res = await apiFetch(`/api/products?${params.toString()}`, {
          auth: false,
        });
        if (!cancelled) {
          setProducts(res.data);
          setMeta(res.meta);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setProducts([]);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [q, category, sort, minPrice, maxPrice, rating, fileType, page]);

  const updateParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === "" || value === "all" || value === null)
          params.delete(key);
        else params.set(key, value);
      }
      if (!("page" in updates)) params.delete("page");
      router.replace(
        `/explore${params.toString() ? `?${params.toString()}` : ""}`,
        { scroll: false },
      );
    },
    [router, searchParams],
  );

  const filterPanel = (
    <div className="pm-card space-y-6 p-6 shadow-xl shadow-violet-200/40">
      <div className="flex items-center justify-between">
        <h3 className="pm-heading flex items-center gap-2 font-bold">
          <SlidersHorizontal size={18} className="text-violet-600" /> Filters
        </h3>
        <button
          onClick={() => router.replace("/explore", { scroll: false })}
          className="flex items-center gap-1 text-sm font-medium text-violet-700 hover:underline"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div>
        <label className="pm-label" htmlFor="filter-category">
          Category
        </label>
        <select
          id="filter-category"
          className="pm-input"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>
              {cat.name} ({cat.productCount})
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="pm-label">Price range (USD)</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            className="pm-input"
            defaultValue={minPrice}
            key={`min-${minPrice}`}
            onBlur={(e) => updateParams({ minPrice: e.target.value })}
            onKeyDown={(e) =>
              e.key === "Enter" && updateParams({ minPrice: e.target.value })
            }
            aria-label="Minimum price"
          />
          <span className="text-slate-400">—</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            className="pm-input"
            defaultValue={maxPrice}
            key={`max-${maxPrice}`}
            onBlur={(e) => updateParams({ maxPrice: e.target.value })}
            onKeyDown={(e) =>
              e.key === "Enter" && updateParams({ maxPrice: e.target.value })
            }
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div>
        <span className="pm-label">Minimum rating</span>
        <div className="space-y-1.5">
          {[4, 3, 0].map((value) => (
            <button
              key={value}
              onClick={() =>
                updateParams({ rating: value ? String(value) : "" })
              }
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                String(value || "") === rating
                  ? "bg-violet-100 font-semibold text-violet-800"
                  : "hover:bg-violet-50"
              }`}
            >
              {value ? (
                <>
                  <Stars value={value} size={15} /> {value}.0 &amp; up
                </>
              ) : (
                "Any rating"
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="pm-label" htmlFor="filter-filetype">
          File type
        </label>
        <select
          id="filter-filetype"
          className="pm-input"
          value={fileType}
          onChange={(e) => updateParams({ fileType: e.target.value })}
        >
          <option value="all">All File Types</option>
          {FILE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="pm-container py-12">
      <div className="relative mb-12 overflow-hidden rounded-[2rem] bg-[#17122b] px-6 py-12 text-center text-white shadow-2xl shadow-violet-300/40 sm:px-12">
        <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-violet-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="relative">
          <span className="pm-badge border border-white/20 bg-white/10 px-4 py-1.5 text-violet-50 backdrop-blur">
            <span className="pm-pulse-dot h-2 w-2 rounded-full bg-emerald-400" />{" "}
            Marketplace
          </span>
          <h1 className="pm-heading mt-4 text-4xl font-extrabold sm:text-5xl">
            Explore{" "}
            <span className="bg-gradient-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
              Products
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-violet-100/90">
            Search, filter and sort approved digital products. Everything here
            is ready for instant download after purchase.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ q: searchInput.trim() });
            }}
            className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-[1.35rem] border border-white/50 bg-white p-2 shadow-2xl shadow-black/30 transition focus-within:ring-4 focus-within:ring-violet-400/30"
          >
            <span className="ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
              <Search size={19} />
            </span>
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by product name, creator, tag or category..."
              className="w-full bg-transparent py-1.5 font-medium text-slate-900 caret-violet-600 outline-none placeholder:font-normal placeholder:text-slate-400"
              aria-label="Search products"
            />
            <button
              type="submit"
              className="pm-btn pm-btn-primary shrink-0 !py-2.5"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32">{filterPanel}</div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-slate-500">
              {meta ? (
                <>
                  Showing{" "}
                  <strong className="text-slate-800">
                    {products?.length || 0}
                  </strong>{" "}
                  of <strong className="text-slate-800">{meta.total}</strong>{" "}
                  products
                  {q && (
                    <>
                      {" "}
                      for “<strong className="text-violet-700">{q}</strong>”
                    </>
                  )}
                </>
              ) : (
                "Loading products..."
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                className="pm-btn pm-btn-outline !py-2.5 lg:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={16} /> Filters
              </button>
              <label className="sr-only" htmlFor="sort">
                Sort products
              </label>
              <select
                id="sort"
                className="pm-input !w-auto !py-2.5"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
              >
                <option value="recent">Recently Added</option>
                <option value="popular">Best Selling / Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {showFilters && <div className="mb-6 lg:hidden">{filterPanel}</div>}

          {products === null ? (
            <ProductSkeletonGrid count={9} />
          ) : error ? (
            <EmptyState title="Could not load products" message={error} />
          ) : products.length ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                meta={meta}
                onPage={(p) => updateParams({ page: String(p) })}
              />
            </>
          ) : (
            <EmptyState
              title="No products match your search"
              message="Try a different keyword, or clear the filters to see the full marketplace."
              action={
                <button
                  className="pm-btn pm-btn-primary"
                  onClick={() => router.replace("/explore")}
                >
                  Clear Search &amp; Filters
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="pm-container py-16">
          <ProductSkeletonGrid count={9} />
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
