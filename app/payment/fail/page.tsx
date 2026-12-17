import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payment/payment-result";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Payment Failed",
  description: "Your CareSync payment could not be completed and the slot has been released.",
  robots: { index: false, follow: false },
};

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<PageLoader label="Checking payment status…" />}>
      <PaymentResult status="fail" />
    </Suspense>
  );
}
