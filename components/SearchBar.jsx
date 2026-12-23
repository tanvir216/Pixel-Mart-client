"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPrice, effectivePrice } from "@/lib/utils";

/**
 * Reusable marketplace search. Typing shows debounced product suggestions;
 * submitting redirects to Explore Products with the keyword in the URL,
 * where matching products load automatically.
 */
export default function SearchBar({
  initialValue = "",
  large = false,
  onSearch,
}) {
  const [keyword, setKeyword] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const router = useRouter();
  const wrapperRef = useRef(null);

  // Debounced autocomplete against the same products endpoint Explore uses.
  useEffect(() => {
    const q = keyword.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setActiveIndex(-1);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch(
          `/api/products?q=${encodeURIComponent(q)}&limit=6`,
          { auth: false },
        );
        if (cancelled) return;
        const items = Array.isArray(res.data) ? res.data : [];
        setSuggestions(items);
        setOpen(items.length > 0);
        setActiveIndex(-1);
      } catch (_) {
        if (!cancelled) {
          setSuggestions([]);
          setOpen(false);
        }
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword]);

  // Close the dropdown on outside click.
  useEffect(() => {
    function onDocumentMouseDown(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onDocumentMouseDown);
    return () => document.removeEventListener("mousedown", onDocumentMouseDown);
  }, []);

  function goToProduct(product) {
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/products/${product._id}`);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (open && activeIndex >= 0 && suggestions[activeIndex]) {
      goToProduct(suggestions[activeIndex]);
      return;
    }
    setOpen(false);
    const q = keyword.trim();
    if (onSearch) {
      onSearch(q);
      return;
    }
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!open || !suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length,
      );
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${large ? "max-w-2xl" : ""}`}
    >
      <form
        onSubmit={handleSubmit}
        className="group flex w-full items-center gap-2 rounded-[1.35rem] border border-white/60 bg-white/95 p-2 shadow-2xl shadow-violet-950/25 ring-1 ring-violet-100 backdrop-blur transition focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-400/25"
      >
        <span className="ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
          <Search size={large ? 21 : 18} />
        </span>
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length) setOpen(true);
          }}
          placeholder="Search templates, UI kits, e-books, creators..."
          className={`w-full bg-transparent font-medium text-slate-900 caret-violet-600 outline-none placeholder:font-normal placeholder:text-slate-400 ${large ? "py-2 text-lg" : "py-1.5"}`}
          aria-label="Search products"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
        />
        <button
          type="submit"
          className={`pm-btn pm-btn-primary shrink-0 ${large ? "!px-7 !py-3" : "!py-2.5"}`}
        >
          Search
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-2xl shadow-violet-950/25"
        >
          {suggestions.map((product, i) => (
            <li key={product._id} role="option" aria-selected={i === activeIndex}>
              <button
                type="button"
                onClick={() => goToProduct(product)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                  i === activeIndex ? "bg-violet-50" : "bg-white"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.thumbnail}
                  alt=""
                  className="h-11 w-16 shrink-0 rounded-lg object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-slate-800">
                    {product.name}
                  </span>
                  <span className="block text-xs text-slate-400">
                    {product.category}
                  </span>
                </span>
                <span className="shrink-0 font-bold text-violet-700">
                  {formatPrice(effectivePrice(product))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
