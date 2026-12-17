import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="pm-container flex flex-col items-center py-24 text-center">
      <p className="pm-heading pm-gradient-text text-8xl font-black">404</p>
      <h1 className="pm-heading mt-4 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 max-w-md text-slate-500">
        The page you are looking for may have been moved, or the product is no longer available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="pm-btn pm-btn-primary">
          <Home size={18} /> Back to Home
        </Link>
        <Link href="/explore" className="pm-btn pm-btn-outline">
          <Compass size={18} /> Explore Products
        </Link>
      </div>
    </div>
  );
}
