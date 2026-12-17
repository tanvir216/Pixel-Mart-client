"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorPage({ error, reset }) {
  return (
    <div className="pm-container flex flex-col items-center py-24 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-rose-100 text-rose-500">
        <AlertTriangle size={38} />
      </span>
      <h1 className="pm-heading mt-6 text-4xl font-extrabold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-slate-500">
        {error?.message || "An unexpected error occurred. Please try again."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => reset()} className="pm-btn pm-btn-primary">
          <RotateCcw size={18} /> Try Again
        </button>
        <Link href="/" className="pm-btn pm-btn-outline">
          <Home size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}
