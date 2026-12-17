"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import { dashboardPathForRole } from "@/lib/utils";
import { Spinner } from "@/components/ui";

export default function DashboardPage() {
  const { user, sessionUser, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!sessionUser) router.replace("/login?callback=/dashboard");
    else router.replace(dashboardPathForRole(user?.role || sessionUser.role || "buyer"));
  }, [loading, sessionUser, user, router]);
  return <Spinner label="Opening your dashboard..." />;
}
