"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Menu,
  X,
  ShoppingCart,
  LayoutDashboard,
  LogOut,
  Scale,
} from "lucide-react";
import { useAuth, useCart } from "./Providers";
import { signOut } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/utils";
import { Logo, Avatar, RoleBadge } from "./ui";

export default function Navbar() {
  const { user, sessionUser, loading } = useAuth();
  const { cart, compare } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Close the mobile menu if the window grows to desktop size.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1280) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const currentUser = user || sessionUser;
  const role = user?.role || sessionUser?.role || "buyer";

  const links = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    { href: "/become-a-seller", label: "Become a Seller" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  async function handleLogout() {
    await signOut();
    clearTokenCache();
    toast.success("Logged out successfully.");
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const linkClass = (href) =>
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition 2xl:px-3 2xl:text-[15px] ${
      pathname === href
        ? "text-violet-700 bg-violet-50"
        : "text-slate-600 hover:text-violet-700 hover:bg-violet-50"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-violet-100 bg-white/90 backdrop-blur">
      <div className="pm-container flex h-[72px] items-center justify-between gap-2">
        <Logo />

        <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/compare"
            className="pm-btn pm-btn-ghost !px-2.5 relative"
            aria-label="Compare products"
          >
            <Scale size={21} />
            {compare.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-[11px] font-bold text-white">
                {compare.length}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="pm-btn pm-btn-ghost !px-2.5 relative"
            aria-label="Cart"
          >
            <ShoppingCart size={21} />
            {cart.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-violet-600 px-1 text-[11px] font-bold text-white">
                {cart.length}
              </span>
            )}
          </Link>

          {loading ? (
            <span className="loading loading-spinner loading-sm text-violet-600 mx-2" />
          ) : currentUser ? (
            <>
              <Link
                href={dashboardPathForRole(role)}
                className="pm-btn pm-btn-primary !px-3.5 !py-2.5 hidden sm:inline-flex 2xl:!px-5"
              >
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <div className="hidden xl:flex items-center gap-2 pl-1">
                <Avatar src={currentUser.image} name={currentUser.name} />
                <div className="leading-tight">
                  <p className="max-w-[150px] truncate text-sm font-semibold">
                    {currentUser.name}
                  </p>
                  <RoleBadge role={role} />
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="pm-btn pm-btn-outline !px-3.5 !py-2.5 hidden sm:inline-flex 2xl:!px-5"
              >
                <LogOut size={17} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="pm-btn pm-btn-ghost !py-2.5 hidden sm:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pm-btn pm-btn-primary !px-3.5 !py-2.5 hidden sm:inline-flex 2xl:!px-5"
              >
                Register
              </Link>
            </>
          )}

          <button
            className="pm-btn pm-btn-ghost !px-2.5 xl:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-violet-100 bg-white xl:hidden">
          <div className="pm-container flex flex-col gap-1 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {currentUser ? (
              <>
                <Link
                  href={dashboardPathForRole(role)}
                  className={linkClass("/dashboard")}
                  onClick={() => setOpen(false)}
                >
                  Dashboard ({role})
                </Link>
                <button
                  onClick={handleLogout}
                  className="pm-btn pm-btn-outline mt-2 w-full"
                >
                  <LogOut size={17} /> Logout
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="pm-btn pm-btn-outline"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="pm-btn pm-btn-primary"
                  onClick={() => setOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
