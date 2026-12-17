"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  LayoutDashboard, ShoppingBag, Star, Heart, UserRound, Package, PlusCircle,
  Receipt, Wallet, Users, Store, ClipboardCheck, CreditCard, MessageSquareWarning,
  LogOut, Menu, X, Home, ShieldAlert,
} from "lucide-react";
import { useAuth } from "./Providers";
import { signOut } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { Avatar, RoleBadge, Spinner } from "./ui";

const NAV = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserRound },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/sales", label: "Sales", icon: Receipt },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/seller/profile", label: "Seller Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "User Management", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: Store },
    { href: "/dashboard/admin/products", label: "Product Management", icon: ClipboardCheck },
    { href: "/dashboard/admin/orders", label: "Order Management", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payment Management", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Review Management", icon: MessageSquareWarning },
  ],
};

const TITLES = {
  buyer: "Buyer Dashboard",
  seller: "Seller Dashboard",
  admin: "Admin Dashboard",
};

export default function DashboardShell({ role, title, subtitle, children }) {
  const { user, sessionUser, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentRole = user?.role || sessionUser?.role || null;
  const blocked = user?.status === "blocked";

  useEffect(() => {
    if (loading) return;
    if (!sessionUser) {
      router.replace(`/login?callback=${encodeURIComponent(pathname)}`);
    } else if (currentRole && currentRole !== role) {
      router.replace("/unauthorized");
    }
  }, [loading, sessionUser, currentRole, role, pathname, router]);

  if (loading || !sessionUser || !currentRole) {
    return <Spinner label="Loading your dashboard..." />;
  }
  if (currentRole !== role) return <Spinner label="Checking your access..." />;

  async function handleLogout() {
    await signOut();
    clearTokenCache();
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  }

  const navItems = NAV[role];
  const isActive = (href) =>
    href === `/dashboard/${role}` ? pathname === href : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-violet-50 p-5">
        <Avatar src={user?.image || sessionUser.image} name={user?.name || sessionUser.name} size="h-12 w-12" />
        <div className="min-w-0">
          <p className="truncate font-bold">{user?.name || sessionUser.name}</p>
          <p className="truncate text-sm text-slate-500">{user?.email || sessionUser.email}</p>
          <div className="mt-1"><RoleBadge role={role} /></div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto pm-scrollbar p-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
              isActive(item.href)
                ? "pm-gradient text-white shadow-lg shadow-violet-200"
                : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            }`}
          >
            <item.icon size={20} /> {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-violet-50 p-4">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700">
          <Home size={20} /> Back to Store
        </Link>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-rose-600 hover:bg-rose-50">
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1500px] items-stretch">
      {/* Desktop sidebar */}
      <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-72 shrink-0 border-r border-violet-100 bg-white lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <section className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">{TITLES[role]}</p>
            <h1 className="pm-heading mt-1 text-3xl font-extrabold">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-slate-500">{subtitle}</p>}
          </div>
          <button className="pm-btn pm-btn-outline !px-3 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open dashboard menu">
            <Menu size={20} />
          </button>
        </div>

        {blocked ? (
          <div className="pm-card flex flex-col items-center px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-100 text-rose-500">
              <ShieldAlert size={30} />
            </span>
            <h2 className="pm-heading mt-5 text-2xl font-bold">Your account has been blocked</h2>
            <p className="mt-2 max-w-md text-slate-500">
              Blocked accounts cannot purchase, sell, upload products or use dashboard features.
              Please contact PixelMart support if you believe this is a mistake.
            </p>
          </div>
        ) : (
          children
        )}
      </section>
    </div>
  );
}
