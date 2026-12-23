"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/components/Providers";
import PaymentResult from "@/components/PaymentResult";
import { Spinner } from "@/components/ui";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();
  const [state, setState] = useState({ status: "verifying", orderId: "", order: null });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    async function verify() {
      if (!sessionId) {
        setState({ status: "failed", orderId: "" });
        return;
      }
      try {
        // The server verifies the Stripe session before marking the order paid.
        const res = await apiFetch("/api/orders/verify-payment", {
          method: "POST",
          body: { sessionId },
        });
        clearCart();
        toast.success("Payment verified. Your downloads are ready!");
        setState({ status: "success", orderId: res.data._id, order: res.data });
      } catch (err) {
        toast.error(err.message);
        setState({ status: "failed", orderId: "" });
      }
    }
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (state.status === "verifying") {
    return <Spinner label="Verifying your payment with Stripe..." />;
  }
  if (state.status === "success") {
    return (
      <PaymentResult
        type="success"
        title="Payment successful!"
        message="Thank you for your purchase. Download your payment voucher and your digital products below."
        orderId={state.orderId}
        order={state.order}
      />
    );
  }
  return (
    <PaymentResult
      type="failed"
      title="Payment could not be verified"
      message="We could not confirm this payment with Stripe, so the order has not been marked as paid. Your cart is still saved — please try checkout again."
    />
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Spinner label="Verifying your payment..." />}>
      <SuccessContent />
    </Suspense>
  );
}
