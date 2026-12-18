"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Sparkles, Wand2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ProductCard from "./ProductCard";
import { EmptyState } from "./ui";

const SUGGESTIONS = [
  "A modern portfolio template for a photographer",
  "UI kit for a finance dashboard app",
  "E-book to learn React faster",
  "Social media graphics pack for a small business",
];

export default function AiRecommender() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [note, setNote] = useState("");

  async function handleRecommend(e, preset) {
    e?.preventDefault();
    const text = (preset || query).trim();
    if (!text) {
      toast.error("Describe what you are looking for first.");
      return;
    }
    setQuery(text);
    setLoading(true);
    setNote("");
    try {
      const res = await apiFetch("/api/ai/recommend", {
        method: "POST",
        body: { query: text },
        auth: false,
      });
      setResults(res.data || []);
      if (res.message) setNote(res.message);
    } catch (err) {
      toast.error(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pm-gradient relative overflow-hidden rounded-[2rem] px-6 py-12 text-white shadow-2xl shadow-violet-400/40 ring-1 ring-white/20 sm:px-12">
      <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-fuchsia-400/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl" />
      <div className="relative">
        <span className="pm-badge border border-white/25 bg-white/15 px-4 py-1.5 text-white backdrop-blur">
          <Sparkles size={14} className="text-amber-300" /> AI Product Finder
        </span>
        <h2 className="pm-heading mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl">
          Tell our AI what you need. Get the right digital product in seconds.
        </h2>
        <p className="mt-3 max-w-2xl text-violet-100">
          Describe your project, budget or style — the recommendation engine
          searches real PixelMart products and explains why each one fits.
        </p>

        <form
          onSubmit={handleRecommend}
          className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. I need a clean e-commerce template under $50..."
            className="w-full rounded-2xl border border-white/40 bg-white px-5 py-3.5 font-medium text-slate-900 caret-violet-600 shadow-xl shadow-violet-950/20 outline-none placeholder:font-normal placeholder:text-slate-400 focus:ring-4 focus:ring-amber-300/60"
            aria-label="Describe the product you want"
          />
          <button
            type="submit"
            disabled={loading}
            className="pm-btn pm-btn-amber shrink-0 !rounded-2xl !px-7 !py-3.5"
          >
            {loading ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <Wand2 size={19} />
            )}
            {loading ? "Thinking..." : "Recommend"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={(e) => handleRecommend(e, s)}
              className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-white/20"
            >
              {s}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl bg-white/10 p-5">
                <div className="pm-skeleton h-36" />
                <div className="pm-skeleton mt-4 h-5 w-3/4" />
                <div className="pm-skeleton mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        )}

        {!loading && results && results.length > 0 && (
          <>
            {note && <p className="mt-6 text-sm text-amber-200">{note}</p>}
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(({ product, reason }) => (
                <div key={product._id} className="flex flex-col gap-3">
                  <div className="flex-1 [&>*]:h-full">
                    <ProductCard product={product} />
                  </div>
                  <p className="rounded-2xl border border-white/20 bg-white/12 px-4 py-3 text-sm leading-relaxed text-violet-50 backdrop-blur">
                    <Sparkles
                      size={15}
                      className="mr-1.5 inline text-amber-300"
                    />
                    {reason}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && results && results.length === 0 && (
          <div className="mt-8 text-slate-800">
            <EmptyState
              title="No recommendation found"
              message="Try describing the product type, category or budget in a different way."
            />
          </div>
        )}
      </div>
    </div>
  );
}
