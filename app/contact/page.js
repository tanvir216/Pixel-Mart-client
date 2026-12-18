"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, MessageCircle, Send, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message.");
      return;
    }
    toast.success(
      "Thank you! Your message has been received. We usually reply within 24 hours.",
    );
    setForm({ name: "", email: "", subject: "", message: "" });
  }

  return (
    <div className="pm-container py-16">
      <SectionHeading
        eyebrow="Contact"
        title="We would love to hear from you"
        subtitle="Questions about a purchase, selling on PixelMart, or your account? Send us a message."
      />
      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: "Office", text: "Dhaka, Bangladesh" },
            { icon: Mail, title: "Email", text: "support@pixelmart.shop" },
            {
              icon: MessageCircle,
              title: "Response time",
              text: "Within 24 hours",
            },
            {
              icon: Clock,
              title: "Support hours",
              text: "Saturday – Thursday, 9 AM – 9 PM (BST)",
            },
          ].map((item) => (
            <div key={item.title} className="pm-card flex gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                <item.icon size={23} />
              </span>
              <div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-0.5 text-slate-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="pm-card space-y-5 p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="pm-label" htmlFor="name">
                Your name
              </label>
              <input
                id="name"
                className="pm-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="pm-label" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                className="pm-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="pm-label" htmlFor="subject">
              Subject
            </label>
            <input
              id="subject"
              className="pm-input"
              placeholder="How can we help?"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="pm-label" htmlFor="message">
              Message
            </label>
            <textarea
              id="message"
              className="pm-input min-h-36"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="pm-btn pm-btn-primary !px-7 !py-3">
            <Send size={17} /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
