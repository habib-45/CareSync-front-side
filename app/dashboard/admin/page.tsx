import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/dashboard/admin/admin-dashboard";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading admin console…" />}>
      <AdminDashboard />
    </Suspense>
  );
}
