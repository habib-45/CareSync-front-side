import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorsCatalog } from "@/components/doctors/doctors-catalog";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Find Specialists",
  description:
    "Search verified specialists at Fouad Al-Khateeb Hospital, Cox's Bazar by department, fee, location, rating and consultation mode. Compare profiles and book live slots online.",
};

export default function DoctorsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading specialist directory…" />}>
      <DoctorsCatalog />
    </Suspense>
  );
}
