"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { roleHome, useAuth } from "@/lib/auth-context";
import { Spinner } from "@/components/ui/spinner";

export function OAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { applyToken } = useAuth();
  const [error, setError] = React.useState("");
  const started = React.useRef(false);

  React.useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = searchParams.get("token");
    const isNew = searchParams.get("new") === "1";

    if (!token) {
      setError("No sign-in token was received from Google. Please try again.");
      return;
    }

    applyToken(token)
      .then(({ user }) => {
        toast.success(isNew ? `Welcome to CareSync, ${user.name.split(" ")[0]}!` : `Welcome back, ${user.name.split(" ")[0]}!`);
        router.replace(roleHome(user.role));
      })
      .catch(() => {
        setError("Google sign-in could not be completed. The session may have expired — please try again.");
      });
  }, [applyToken, router, searchParams]);

  return (
    <section className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="surface-card w-full max-w-md p-10 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          {error ? <ShieldCheck className="size-6" /> : <Spinner className="size-6" />}
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em]">
          {error ? "Sign-in incomplete" : "Completing Google sign-in…"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {error || "Verifying your secure session and preparing your dashboard."}
        </p>
        {error && (
          <button
            type="button"
            onClick={() => router.replace("/login?error=google_unavailable")}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            Back to login
          </button>
        )}
      </div>
    </section>
  );
}
