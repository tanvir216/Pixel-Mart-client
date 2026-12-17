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
      className={`flex w-full items-center gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-violet-900/10 ${
        large ? "max-w-2xl" : ""
      }`}
    >
      <Search
        className="ml-2 shrink-0 text-violet-500"
        size={large ? 24 : 20}
      />
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Search templates, UI kits, e-books, creators..."
        className={`w-full bg-transparent text-slate-900 caret-violet-600 outline-none placeholder:text-slate-400 ${large ? "py-2 text-lg" : "py-1.5"}`}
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
