"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Zap, Store } from "lucide-react";
import { Logo } from "./ui";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="pm-container grid items-stretch gap-10 py-14 lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        className="pm-gradient relative hidden overflow-hidden rounded-[2rem] p-12 text-white shadow-2xl shadow-violet-400/40 ring-1 ring-white/20 lg:flex lg:flex-col lg:justify-between"
      >
        <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-400/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-amber-400/25 blur-3xl" />
        <div className="relative">
          <Logo light />
          <h2 className="pm-heading mt-14 text-4xl font-extrabold leading-tight">
            One account for buying, selling and downloading.
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-violet-100">
            Join PixelMart as a buyer today, and apply as a seller whenever you
            are ready to publish your own digital products.
          </p>
        </div>
        <ul className="relative mt-14 space-y-4 text-violet-50">
          <li className="flex gap-3">
            <ShieldCheck className="shrink-0 text-emerald-300" /> Role-based
            dashboards for buyers, sellers and admins
          </li>
          <li className="flex gap-3">
            <Zap className="shrink-0 text-amber-300" /> Instant downloads after
            verified payment
          </li>
          <li className="flex gap-3">
            <Store className="shrink-0 text-sky-300" /> Creators keep 90% of
            every sale
          </li>
        </ul>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="pm-card relative mx-auto w-full max-w-lg self-center overflow-hidden p-8 shadow-2xl shadow-violet-200/60 sm:p-10"
      >
        <div className="lg:hidden">
          <Logo />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400"
        />
        <h1 className="pm-heading mt-4 text-3xl font-extrabold lg:mt-0">
          {title}
        </h1>
        <p className="mt-2 text-slate-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
        {footer && (
          <div className="mt-6 border-t border-violet-50 pt-5 text-center text-sm text-slate-500">
            {footer}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function GoogleButton({ onClick, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="pm-btn pm-btn-outline w-full !py-3"
    >
      <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
        <path
          fill="#FFC107"
          d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
        />
        <path
          fill="#FF3D00"
          d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
        />
        <path
          fill="#4CAF50"
          d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
        />
        <path
          fill="#1976D2"
          d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
        />
      </svg>
      Continue with Google
    </button>
  );
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-slate-400">
      <span className="h-px flex-1 bg-violet-100" /> or{" "}
      <span className="h-px flex-1 bg-violet-100" />
    </div>
  );
}
