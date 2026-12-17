import type { Metadata } from "next";
import { Suspense } from "react";
import { OperatorDashboard } from "@/components/dashboard/operator/operator-dashboard";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Doctor Workspace",
  robots: { index: false, follow: false },
};

export default function OperatorDashboardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading your practice…" />}>
      <OperatorDashboard />
    </Suspense>
  );
}
