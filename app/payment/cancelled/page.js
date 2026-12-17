"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import PaymentResult from "@/components/PaymentResult";
import { Spinner } from "@/components/ui";

function CancelledContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "";
  const done = useRef(false);

  // Tell the server the buyer cancelled, so the unpaid order is marked "cancelled".
  useEffect(() => {
    if (!orderId || done.current) return;
    done.current = true;
    apiFetch(`/api/orders/${orderId}/cancel`, { method: "POST" }).catch(() => {});
  }, [orderId]);

  return (
    <PaymentResult
      type="cancelled"
      title="Payment cancelled"
      message="You cancelled the Stripe checkout, so this order remains unpaid and no downloads were unlocked. Your cart is still saved whenever you are ready."
      orderId={orderId}
    />
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<Spinner label="Loading..." />}>
      <CancelledContent />
    </Suspense>
  );
}
