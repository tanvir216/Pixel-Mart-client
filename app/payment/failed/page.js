import PaymentResult from "@/components/PaymentResult";

export const metadata = { title: "Payment Failed — PixelMart" };

export default function PaymentFailedPage() {
  return (
    <PaymentResult
      type="failed"
      title="Payment failed"
      message="Your payment was not completed and you have not been charged for this order. Please check your payment details and try again."
    />
  );
}
