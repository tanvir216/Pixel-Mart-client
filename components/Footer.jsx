import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { Logo } from "./ui";

function FacebookIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="Facebook"
    >
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z" />
    </svg>
  );
}
function InstagramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-label="Instagram"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </svg>
  );
}
function LinkedinIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="LinkedIn"
    >
      <path d="M6.9 8.6H4V20h2.9V8.6zM5.4 7.3a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4zM20 13.4c0-3-1.6-4.9-4.2-4.9-1.5 0-2.4.8-3 1.5V8.6H10V20h2.9v-5.7c0-1.3.6-2.1 1.8-2.1 1.1 0 1.7.7 1.7 2.1V20H20v-6.6z" />
    </svg>
  );
}
function YoutubeIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="YouTube"
    >
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z" />
    </svg>
  );
}

// X (Twitter) logo as inline SVG — the current rebrand mark, not the old bird.
function XIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="X"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden bg-[#140e2a] text-slate-300">
      <div className="pm-grid-pattern pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400"
      />
      <div className="pm-container relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            PixelMart is a multi-vendor marketplace for digital products —
            website templates, UI kits, source code, graphics, e-books and more,
            delivered instantly after purchase.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              {
                icon: <FacebookIcon />,
                label: "Facebook",
                href: "https://www.facebook.com/",
              },
              { icon: <XIcon />, label: "X", href: "https://x.com/" },
              {
                icon: <InstagramIcon />,
                label: "Instagram",
                href: "https://www.instagram.com/",
              },
              {
                icon: <LinkedinIcon />,
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/md-tanvir-ahammed-mizan-4aa302431",
              },
              {
                icon: <YoutubeIcon />,
                label: "YouTube",
                href: "https://www.youtube.com/",
              },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/8 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-gradient-to-br hover:from-violet-600 hover:to-fuchsia-500 hover:text-white hover:shadow-lg hover:shadow-violet-500/40"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="pm-heading mb-5 text-lg font-bold text-white after:mt-2 after:block after:h-1 after:w-10 after:rounded-full after:bg-gradient-to-r after:from-violet-500 after:to-amber-400">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/explore"
              >
                Explore Products
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/become-a-seller"
              >
                Become a Seller
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/about"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/contact"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="pm-heading mb-5 text-lg font-bold text-white after:mt-2 after:block after:h-1 after:w-10 after:rounded-full after:bg-gradient-to-r after:from-violet-500 after:to-amber-400">
            Support
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/privacy"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/terms"
              >
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/login"
              >
                Login
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/register"
              >
                Register
              </Link>
            </li>
            <li>
              <Link
                className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
                href="/cart"
              >
                My Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="pm-heading mb-5 text-lg font-bold text-white after:mt-2 after:block after:h-1 after:w-10 after:rounded-full after:bg-gradient-to-r after:from-violet-500 after:to-amber-400">
            Contact
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin size={18} className="shrink-0 text-violet-400" /> Dhaka,
              Bangladesh
            </li>
            <li className="flex gap-2.5">
              <Mail size={18} className="shrink-0 text-violet-400" />{" "}
              support@pixelmart.shop
            </li>
            <li className="flex gap-2.5">
              <Clock size={18} className="shrink-0 text-violet-400" /> Sat –
              Thu, 9 AM – 9 PM (BST)
            </li>
          </ul>
          <p className="mt-4 text-sm text-slate-400">
            Secure checkout, instant downloads and creator-friendly selling
            tools.
          </p>
        </div>
      </div>
      <div className="relative border-t border-white/10 bg-black/20">
        <div className="pm-container flex flex-col items-center justify-between gap-2 py-5 text-sm text-slate-400 sm:flex-row">
          <p>© {year} PixelMart. All rights reserved.</p>
          <p>
            <Link
              href="/privacy"
              className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
            >
              Privacy Policy
            </Link>
            {" · "}
            <Link
              href="/terms"
              className="inline-block transition duration-200 hover:translate-x-1 hover:text-amber-300"
            >
              Terms &amp; Conditions
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
