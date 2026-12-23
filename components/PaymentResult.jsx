"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { CheckCircle2, XCircle, Ban, Download, Compass, RotateCcw, Receipt } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { openVoucher } from "@/lib/voucher";

async function downloadProduct(orderId, productId) {
  try {
    const res = await apiFetch(`/api/orders/${orderId}/download/${productId}`);
    if (res.data.downloadUrl) {
      window.open(res.data.downloadUrl, "_blank", "noopener,noreferrer");
      toast.success(`Downloading ${res.data.productName}...`);
    } else {
      toast.success(`Your file is ready. Storage key: ${res.data.storageKey}`);
    }
  } catch (err) {
    toast.error(err.message);
  }
}

export default function PaymentResult({ type, title, message, orderId, order }) {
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
      {type === "success" && order && (
        <div className="mt-8 w-full max-w-lg rounded-3xl border border-violet-100 bg-white p-6 text-left shadow-sm">
          <p className="font-bold text-slate-800">Your payment voucher is ready</p>
          <p className="mt-1 text-sm text-slate-500">
            Voucher No: PM-{String(order._id).slice(-8).toUpperCase()} · Total paid ${Number(order.total || 0).toFixed(2)}
          </p>
          <button
            className="pm-btn pm-btn-primary mt-4 w-full !py-3"
            onClick={() => {
              if (!openVoucher(order)) toast.error("Please allow pop-ups to open the voucher.");
            }}
          >
            <Receipt size={18} /> Download Payment Voucher
          </button>
          {(order.items || []).map((item) => (
            <button
              key={item.productId}
              className="pm-btn pm-btn-outline mt-3 w-full !py-3"
              onClick={() => downloadProduct(order._id, item.productId)}
            >
              <Download size={18} /> Download {item.name}
            </button>
          ))}
        </div>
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
