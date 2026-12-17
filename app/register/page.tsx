import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a CareSync patient account or apply as a specialist at Fouad Al-Khateeb Hospital, Cox's Bazar.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader label="Preparing registration…" />}>
      <RegisterForm />
    </Suspense>
  );
}
