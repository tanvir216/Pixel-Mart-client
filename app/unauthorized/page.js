"use client";

import Link from "next/link";
import { ShieldAlert, Home, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { dashboardPathForRole } from "@/lib/utils";

export default function UnauthorizedPage() {
  const { user, sessionUser } = useAuth();
  const role = user?.role || sessionUser?.role;
  return (
    <div className="pm-container flex flex-col items-center py-24 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-rose-100 text-rose-500">
        <ShieldAlert size={38} />
      </span>
      <h1 className="pm-heading mt-6 text-4xl font-extrabold">Unauthorized access</h1>
      <p className="mt-3 max-w-md text-slate-500">
        Your account role does not have permission to view this page. Dashboards only show the
        navigation and data allowed for your role.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {role ? (
          <Link href={dashboardPathForRole(role)} className="pm-btn pm-btn-primary">
            <LayoutDashboard size={18} /> Go to My Dashboard
          </Link>
        ) : (
          <Link href="/login" className="pm-btn pm-btn-primary">Log In</Link>
        )}
        <Link href="/" className="pm-btn pm-btn-outline">
          <Home size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}
