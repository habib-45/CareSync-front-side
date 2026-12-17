import type { Metadata } from "next";
import { ClinicsClient } from "@/components/clinics/clinics-client";

export const metadata: Metadata = {
  title: "Clinics & Departments",
  description:
    "Explore the six specialist departments and partner care services at Fouad Al-Khateeb Hospital, Cox's Bazar — live doctor counts, average fees and ratings.",
};

export default function ClinicsPage() {
  return <ClinicsClient />;
}
