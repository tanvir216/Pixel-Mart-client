"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import { dashboardPathForRole } from "@/lib/utils";
import { Spinner } from "@/components/ui";

export default function ProfilePage() {
  const { user, sessionUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!sessionUser) {
      router.replace("/login?callback=/profile");
      return;
    }
    const role = user?.role || sessionUser.role || "buyer";
    if (role === "admin") router.replace("/dashboard/admin");
    else router.replace(`${dashboardPathForRole(role)}/profile`);
  }, [loading, sessionUser, user, router]);

  return <Spinner label="Opening your profile..." />;
}
