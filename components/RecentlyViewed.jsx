"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { SectionHeading } from "./ui";

export const RECENTLY_VIEWED_KEY = "pixelmart-recently-viewed";

export default function RecentlyViewed() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(
        localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]",
      );
      if (Array.isArray(parsed)) {
        setItems(parsed.filter((item) => item && item._id && item.name));
      }
    } catch (_) {
      setItems([]);
    }
  }, []);

  if (!items.length) return null;

  return (
    <section className="pm-container pt-20">
      <SectionHeading
        eyebrow="Pick up where you left off"
        title="Recently Viewed"
        subtitle="Products you looked at on this device, newest first."
      />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
