import type { Metadata } from "next";
import { Suspense } from "react";
import { OAuthCallback } from "@/components/auth/oauth-callback";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Signing In",
  robots: { index: false, follow: false },
};

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<PageLoader label="Completing sign-in…" />}>
      <OAuthCallback />
    </Suspense>
  );
}
