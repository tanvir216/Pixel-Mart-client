"use client";

import Link from "next/link";
import { CheckCircle2, XCircle, Ban, Download, Compass, RotateCcw } from "lucide-react";

export default function PaymentResult({ type, title, message, orderId }) {
  const config = {
    success: { icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-500" },
    failed: { icon: XCircle, tone: "bg-rose-100 text-rose-500" },
    cancelled: { icon: Ban, tone: "bg-amber-100 text-amber-500" },
  }[type];
  const Icon = config.icon;

  return (
    <div className="pm-container flex flex-col items-center py-24 text-center">
      <span className={`grid h-24 w-24 place-items-center rounded-full ${config.tone}`}>
        <Icon size={48} />
      </span>
      <h1 className="pm-heading mt-7 text-4xl font-extrabold">{title}</h1>
      <p className="mt-3 max-w-lg leading-relaxed text-slate-500">{message}</p>
      {orderId && (
        <p className="mt-4 rounded-xl bg-violet-50 px-4 py-2.5 font-mono text-sm text-violet-800">
          Order ID: {orderId}
        </p>
      )}
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        {type === "success" ? (
          <>
            <Link href="/dashboard/buyer/purchases" className="pm-btn pm-btn-primary !px-7 !py-3">
              <Download size={18} /> Go to My Downloads
            </Link>
            <Link href="/explore" className="pm-btn pm-btn-outline !px-7 !py-3">
              <Compass size={18} /> Continue Shopping
            </Link>
          </>
        ) : (
          <>
            <Link href="/checkout" className="pm-btn pm-btn-primary !px-7 !py-3">
              <RotateCcw size={18} /> Try Checkout Again
            </Link>
            <Link href="/cart" className="pm-btn pm-btn-outline !px-7 !py-3">Back to Cart</Link>
          </>
        )}
      </div>
    </div>
  );
}
