import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/payment-result";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Payment Successful",
  description: "Your CareSync consultation payment is confirmed.",
  robots: { index: false, follow: false },
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Confirming your payment…" />}>
      <PaymentResult status="success" />
    </Suspense>
  );
}
