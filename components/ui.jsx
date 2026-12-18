"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Star,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

export function Logo({ light = false, size = "text-2xl" }) {
  const pathname = usePathname();

  function handleClick() {
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <Link
      href="/"
      onClick={handleClick}
      aria-label="PixelMart home"
      className="flex shrink-0 cursor-pointer items-center gap-2"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl pm-gradient text-white font-black text-lg shadow-lg shadow-violet-300">
        P
      </span>
      <span
        className={`pm-heading font-extrabold ${size} ${light ? "text-white" : "text-[#17122b]"}`}
      >
        Pixel<span className="text-violet-600">Mart</span>
      </span>
    </Link>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <div className={`mb-10 ${center ? "text-center" : ""}`}>
      {eyebrow && (
        <span className="pm-badge bg-violet-100 text-violet-700 mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="pm-heading text-3xl sm:text-4xl font-extrabold">
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-slate-500 max-w-2xl ${center ? "mx-auto" : ""}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function MotionSection({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function Stars({ value = 0, size = 16 }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`Rated ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(value)
              ? "fill-amber-400 text-amber-400"
              : "text-slate-300"
          }
        />
      ))}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    approved: "bg-emerald-100 text-emerald-700",
    paid: "bg-emerald-100 text-emerald-700",
    active: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    unpaid: "bg-amber-100 text-amber-700",
    rejected: "bg-rose-100 text-rose-700",
    failed: "bg-rose-100 text-rose-700",
    blocked: "bg-rose-100 text-rose-700",
    removed: "bg-rose-100 text-rose-700",
    archived: "bg-slate-200 text-slate-600",
    cancelled: "bg-slate-200 text-slate-600",
  };
  return (
    <span
      className={`pm-badge ${styles[status] || "bg-violet-100 text-violet-700"}`}
    >
      {status}
    </span>
  );
}

export function RoleBadge({ role }) {
  const styles = {
    admin: "bg-rose-100 text-rose-700",
    seller: "bg-violet-100 text-violet-700",
    buyer: "bg-sky-100 text-sky-700",
  };
  return (
    <span className={`pm-badge ${styles[role] || styles.buyer}`}>{role}</span>
  );
}

export function EmptyState({ title = "Nothing here yet", message, action }) {
  return (
    <div className="pm-card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-violet-100 text-violet-600 mb-4">
        <PackageSearch size={30} />
      </span>
      <h3 className="pm-heading text-xl font-bold">{title}</h3>
      {message && <p className="mt-2 max-w-md text-slate-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ProductSkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="pm-card overflow-hidden">
          <div className="pm-skeleton h-44 rounded-none" />
          <div className="p-5 space-y-3">
            <div className="pm-skeleton h-4 w-1/3" />
            <div className="pm-skeleton h-5 w-full" />
            <div className="pm-skeleton h-4 w-2/3" />
            <div className="pm-skeleton h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <span className="loading loading-spinner loading-lg text-violet-600" />
      <p className="text-slate-500 font-medium">{label}</p>
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= meta.totalPages; i++) {
    if (i === 1 || i === meta.totalPages || Math.abs(i - meta.page) <= 1)
      pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <button
        className="pm-btn pm-btn-outline !px-3 !py-2"
        disabled={meta.page <= 1}
        onClick={() => onPage(meta.page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`pm-btn !px-4 !py-2 ${p === meta.page ? "pm-btn-primary" : "pm-btn-outline"}`}
          >
            {p}
          </button>
        ),
      )}
      <button
        className="pm-btn pm-btn-outline !px-3 !py-2"
        disabled={meta.page >= meta.totalPages}
        onClick={() => onPage(meta.page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide = false }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/50 p-3"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className={`w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto pm-scrollbar rounded-2xl bg-white p-6 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="pm-heading text-xl font-bold">{title}</h3>
          <button
            onClick={onClose}
            className="pm-btn pm-btn-ghost !p-2"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = "violet" }) {
  const tones = {
    violet: "bg-violet-100 text-violet-700",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
    sky: "bg-sky-100 text-sky-700",
    rose: "bg-rose-100 text-rose-700",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="pm-card p-5 flex items-start gap-4"
    >
      <span
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}
      >
        <Icon size={24} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="pm-heading text-2xl font-extrabold truncate">{value}</p>
        {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
      </div>
    </motion.div>
  );
}

export function Avatar({ src, name, size = "h-10 w-10" }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name || "User"}
        className={`${size} rounded-full object-cover border border-violet-100`}
      />
    );
  }
  return (
    <span
      className={`${size} grid place-items-center rounded-full pm-gradient text-white font-bold`}
    >
      {(name || "P").trim().charAt(0).toUpperCase()}
    </span>
  );
}
