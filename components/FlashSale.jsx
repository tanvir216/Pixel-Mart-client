"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { apiFetch } from "@/lib/api";
import ProductCard from "./ProductCard";
import { SectionHeading } from "./ui";

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function FlashSale() {
  const [products, setProducts] = useState([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/products/flash-sale", { auth: false })
      .then((res) => {
        if (!cancelled) setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = products.filter((p) => {
    if (!p.flashEndsAt) return true;
    const ends = new Date(p.flashEndsAt).getTime();
    return Number.isNaN(ends) || ends > now;
  });

  useEffect(() => {
    if (!visible.length) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
    // Re-arm only when the section appears/disappears; the tick itself
    // re-renders with a fresh `now` and expired items drop out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.length > 0]);

  if (!visible.length) return null;

  const endTimes = visible
    .map((p) => new Date(p.flashEndsAt).getTime())
    .filter((t) => !Number.isNaN(t) && t > now);
  const nearestEnd = endTimes.length ? Math.min(...endTimes) : null;
  const remaining = nearestEnd ? Math.max(0, nearestEnd - now) : 0;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const units = [
    ...(days > 0 ? [{ label: "Days", value: pad(days) }] : []),
    { label: "Hours", value: pad(hours) },
    { label: "Mins", value: pad(minutes) },
    { label: "Secs", value: pad(seconds) },
  ];

  return (
    <section className="pm-container pt-20">
      <SectionHeading
        eyebrow="Limited time"
        title="Flash Sale"
        subtitle="Deep discounts for a short window — prices go back up when the timer runs out."
      />
      {nearestEnd && (
        <div className="mb-8 flex items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold text-rose-600">
            <Zap size={18} className="fill-rose-500 text-rose-500" /> Ends in
          </span>
          {units.map((unit) => (
            <span key={unit.label} className="text-center">
              <span className="pm-heading block min-w-14 rounded-xl bg-[#17122b] px-3 py-2 text-xl font-black tabular-nums text-white shadow-lg shadow-violet-300/50">
                {unit.value}
              </span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {unit.label}
              </span>
            </span>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
