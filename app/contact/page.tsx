import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/contact-client";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Contact the CareSync care desk at Fouad Al-Khateeb Hospital, Cox's Bazar. Hotlines, location map and a secure support ticket form with tracked reference numbers.",
};

export default function ContactPage() {
  return <ContactClient />;
}
