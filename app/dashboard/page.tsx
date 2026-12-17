"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { roleHome, useAuth } from "@/lib/auth-context";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  React.useEffect(() => {
    if (loading) return;
    router.replace(user ? roleHome(user.role) : "/login?redirect=%2Fdashboard");
  }, [loading, user, router]);

  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner className="size-6 text-primary" />
    </div>
  );
}
