import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Log In",
  description: "Sign in to CareSync to manage appointments, prescriptions, payments or your specialist practice.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Preparing sign in…" />}>
      <LoginForm />
    </Suspense>
  );
}
