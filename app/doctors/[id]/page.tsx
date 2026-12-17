import type { Metadata } from "next";
import { DoctorDetail } from "@/components/doctors/doctor-detail";

export const metadata: Metadata = {
  title: "Specialist Profile & Booking",
  description:
    "Review qualifications, experience, patient reviews and live consultation slots, then book an in-person or online appointment with a verified specialist at Fouad Al-Khateeb Hospital, Cox's Bazar.",
};

export default async function DoctorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DoctorDetail id={id} />;
}
