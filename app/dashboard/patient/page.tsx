import type { Metadata } from "next";
import { Suspense } from "react";
import { PatientDashboard } from "@/components/dashboard/patient/patient-dashboard";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Patient Dashboard",
  robots: { index: false, follow: false },
};

export default function PatientDashboardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading your appointments…" />}>
      <PatientDashboard />
    </Suspense>
  );
}
