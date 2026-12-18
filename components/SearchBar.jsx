"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

/**
 * Reusable marketplace search. Submitting redirects to Explore Products
 * with the keyword in the URL, where matching products load automatically.
 */
export default function SearchBar({
  initialValue = "",
  large = false,
  onSearch,
}) {
  const [keyword, setKeyword] = useState(initialValue);
  const router = useRouter();

  function handleSubmit(e) {
    e.preventDefault();
    const q = keyword.trim();
    if (onSearch) {
      onSearch(q);
      return;
    }
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`group flex w-full items-center gap-2 rounded-[1.35rem] border border-white/60 bg-white/95 p-2 shadow-2xl shadow-violet-950/25 ring-1 ring-violet-100 backdrop-blur transition focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-400/25 ${
        large ? "max-w-2xl" : ""
      }`}
    >
      <span className="ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
        <Search size={large ? 21 : 18} />
      </span>
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Search templates, UI kits, e-books, creators..."
        className={`w-full bg-transparent font-medium text-slate-900 caret-violet-600 outline-none placeholder:font-normal placeholder:text-slate-400 ${large ? "py-2 text-lg" : "py-1.5"}`}
        aria-label="Search products"
      />
      <button
        type="submit"
        className={`pm-btn pm-btn-primary shrink-0 ${large ? "!px-7 !py-3" : "!py-2.5"}`}
      >
        Search
      </button>
    </form>
  );
}
