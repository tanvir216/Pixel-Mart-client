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
  Sparkles,
  Zap,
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
  const [scrolled, setScrolled] = useState(false);

  // Close the mobile menu if the window grows to desktop size,
  // and deepen the header shadow once the page scrolls.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1280) setOpen(false);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const pathname = usePathname();
  const router = useRouter();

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
    `whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition 2xl:px-4 2xl:text-[15px] ${
      pathname === href
        ? "pm-gradient text-white shadow-lg shadow-violet-300/60"
        : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-shadow duration-300 ${
        scrolled
          ? "border-violet-200/70 bg-white/92 shadow-[0_16px_40px_-24px_rgba(76,29,149,0.55)]"
          : "border-violet-100/80 bg-white/85"
      }`}
    >
      {/* Announcement bar */}
      <div className="pm-gradient hidden text-white sm:block">
        <div className="pm-container flex h-9 items-center justify-center gap-2 text-[13px] font-medium">
          <Sparkles size={14} className="text-amber-300" />
          <span className="truncate">
            Creator-friendly marketplace — sellers keep <strong>90%</strong> of
            every sale
          </span>
          <span className="hidden items-center gap-1 text-violet-200 md:inline-flex">
            <Zap size={13} className="text-amber-300" /> Instant downloads after
            checkout
          </span>
        </div>
      </div>

      <div className="pm-container flex h-[72px] items-center justify-between gap-2">
        <Logo />

        <nav className="hidden items-center gap-0.5 rounded-full border border-violet-100 bg-white/70 p-1.5 shadow-sm shadow-violet-100 xl:flex 2xl:gap-1">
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
            className="relative grid h-11 w-11 place-items-center rounded-full border border-violet-100 bg-white text-slate-600 shadow-sm shadow-violet-100 transition hover:-translate-y-0.5 hover:border-violet-300 hover:text-violet-700"
            aria-label="Compare products"
          >
            <Scale size={21} />
            {compare.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">
                {compare.length}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative grid h-11 w-11 place-items-center rounded-full border border-violet-100 bg-white text-slate-600 shadow-sm shadow-violet-100 transition hover:-translate-y-0.5 hover:border-violet-300 hover:text-violet-700"
            aria-label="Cart"
          >
            <ShoppingCart size={21} />
            {cart.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">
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
                className="pm-btn pm-btn-primary hidden !rounded-full !px-3.5 !py-2.5 sm:inline-flex 2xl:!px-5"
              >
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <div className="hidden items-center gap-2 rounded-full border border-violet-100 bg-white py-1 pl-1 pr-3 shadow-sm shadow-violet-100 xl:flex">
                <Avatar src={currentUser.image} name={currentUser.name} />
                <div className="leading-tight">
                  <p className="max-w-[130px] truncate text-sm font-semibold">
                    {currentUser.name}
                  </p>
                  <RoleBadge role={role} />
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="pm-btn pm-btn-outline hidden !rounded-full !px-3.5 !py-2.5 sm:inline-flex 2xl:!px-5"
              >
                <LogOut size={17} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="pm-btn pm-btn-ghost hidden !rounded-full !py-2.5 sm:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pm-btn pm-btn-primary hidden !rounded-full !px-3.5 !py-2.5 sm:inline-flex 2xl:!px-5"
              >
                Register
              </Link>
            </>
          )}

          <button
            className="grid h-11 w-11 place-items-center rounded-full border border-violet-100 bg-white text-slate-700 shadow-sm shadow-violet-100 xl:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-violet-100 bg-white/95 backdrop-blur-xl xl:hidden">
          <div className="pm-container flex flex-col gap-1.5 py-4">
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
