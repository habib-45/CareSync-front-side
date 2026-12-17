import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/payment-result";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description: "Your CareSync checkout was cancelled and the reserved slot has been released.",
  robots: { index: false, follow: false },
};

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PageLoader label="Updating your booking…" />}>
      <PaymentResult status="cancel" />
    </Suspense>
  );
}
