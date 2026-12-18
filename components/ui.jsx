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
    // Already on the home page: smoothly scroll back to the top.
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <Link
      href="/"
      onClick={handleClick}
      aria-label="PixelMart home"
      className="group flex shrink-0 cursor-pointer items-center gap-2.5"
    >
      <span className="pm-gradient relative grid h-11 w-11 place-items-center overflow-hidden rounded-2xl text-white shadow-lg shadow-violet-400/40 ring-1 ring-white/30 transition duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <span className="pointer-events-none absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white/25 blur-[6px]" />
        {/* Pixel blocks forming a "P" */}
        <span
          className="relative grid grid-cols-3 gap-[2.5px]"
          aria-hidden="true"
        >
          {[1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0].map((on, i) => (
            <span
              key={i}
              className={`h-[5px] w-[5px] rounded-[1.5px] ${on ? "bg-white" : "bg-transparent"}`}
            />
          ))}
        </span>
      </span>
      <span
        className={`pm-heading font-extrabold tracking-tight ${size} ${light ? "text-white" : "text-[#17122b]"}`}
      >
        Pixel<span className="pm-gradient-text">Mart</span>
      </span>
    </Link>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <MotionSection className={`mb-12 ${center ? "text-center" : ""}`}>
      {eyebrow && (
        <span className="pm-badge mb-4 border border-violet-200/80 bg-white/80 text-violet-700 shadow-sm shadow-violet-100 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500" />
          {eyebrow}
        </span>
      )}
      <h2 className="pm-heading text-3xl font-extrabold leading-tight sm:text-[2.6rem]">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className={`mt-4 block h-1.5 w-20 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 ${center ? "mx-auto" : ""}`}
      />
      {subtitle && (
        <p
          className={`mt-4 max-w-2xl leading-relaxed text-slate-500 ${center ? "mx-auto" : ""}`}
        >
          {subtitle}
        </p>
      )}
    </MotionSection>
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
    <div className="pm-card relative flex flex-col items-center overflow-hidden px-6 py-14 text-center">
      <span className="pointer-events-none absolute -top-16 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-violet-300/25 blur-3xl" />
      <span className="pm-gradient relative mb-5 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-[1.4rem] text-white shadow-xl shadow-violet-300/50">
        <PackageSearch size={32} />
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
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-[#17122b]/60 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className={`w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto pm-scrollbar rounded-[1.6rem] border border-violet-100 bg-white p-6 shadow-2xl shadow-violet-950/30`}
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
    violet: "from-violet-600 to-fuchsia-500 shadow-violet-300/60",
    amber: "from-amber-500 to-orange-500 shadow-orange-300/60",
    emerald: "from-emerald-500 to-teal-500 shadow-emerald-300/60",
    sky: "from-sky-500 to-blue-600 shadow-sky-300/60",
    rose: "from-rose-500 to-pink-600 shadow-rose-300/60",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="pm-card pm-card-hover relative flex items-start gap-4 overflow-hidden p-5"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tones[tone]}`}
      />
      <span
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tones[tone]}`}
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
        className={`${size} rounded-full object-cover ring-2 ring-violet-200 ring-offset-2 ring-offset-white`}
      />
    );
  }
  return (
    <span
      className={`${size} pm-gradient grid place-items-center rounded-full font-bold text-white shadow-md shadow-violet-300/50 ring-2 ring-violet-200 ring-offset-2 ring-offset-white`}
    >
      {(name || "P").trim().charAt(0).toUpperCase()}
    </span>
  );
}
