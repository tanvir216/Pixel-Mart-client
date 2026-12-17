import Link from "next/link";
import { ShieldCheck, Zap, Store, Users, ArrowRight } from "lucide-react";
import { SectionHeading, MotionSection } from "@/components/ui";

export const metadata = { title: "About — PixelMart" };

export default function AboutPage() {
  return (
    <div className="pm-container py-16">
      <SectionHeading
        eyebrow="About PixelMart"
        title="A marketplace built for digital creators"
        subtitle="PixelMart connects independent creators with buyers who need production-ready digital assets — templates, UI kits, source code, graphics, illustrations, e-books and presentation templates."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <MotionSection>
          <div className="pm-card h-full p-8">
            <h2 className="pm-heading text-2xl font-bold">Our story</h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Great digital products often sit on a creator's hard drive, while
              buyers waste hours searching for something trustworthy. PixelMart
              closes that gap: every product is reviewed by our admin team
              before it goes live, file details and verified reviews are shown
              up front, and downloads unlock instantly after a verified payment.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Creators keep 90% of every sale, with transparent commission
              reporting and real sales analytics — no hidden fees, no guesswork.
            </p>
          </div>
        </MotionSection>
        <MotionSection delay={0.1}>
          <div className="pm-gradient h-full rounded-[1.25rem] p-8 text-white">
            <h2 className="pm-heading text-2xl font-bold">
              What you can find here
            </h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 text-violet-50">
              {[
                "Website Templates",
                "UI Kits",
                "Source Code",
                "Graphics & Icons",
                "Illustrations",
                "E-Books",
                "Presentations",
                "Design Assets",
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-xl bg-white/12 px-4 py-3 font-medium"
                >
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/explore" className="pm-btn pm-btn-amber mt-7">
              Explore Products <ArrowRight size={17} />
            </Link>
          </div>
        </MotionSection>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: "Reviewed products",
            text: "Admins approve every product before buyers can purchase it.",
          },
          {
            icon: Zap,
            title: "Instant delivery",
            text: "Files unlock immediately after payment verification.",
          },
          {
            icon: Store,
            title: "Creator-first",
            text: "Sellers earn 90% with clear earnings and sales reports.",
          },
          {
            icon: Users,
            title: "Verified reviews",
            text: "Only customers who bought a product can review it.",
          },
        ].map((item, i) => (
          <MotionSection key={item.title} delay={i * 0.07}>
            <div className="pm-card h-full p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                <item.icon size={24} />
              </span>
              <h3 className="pm-heading mt-4 text-lg font-bold">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.text}
              </p>
            </div>
          </MotionSection>
        ))}
      </div>
    </div>
  );
}
