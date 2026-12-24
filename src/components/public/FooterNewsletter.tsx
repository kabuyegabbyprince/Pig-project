"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M15.5 3h-2.5a4 4 0 0 0-4 4v3H6.5v3.5H9V21h3.8v-7.5h3l.7-3.5h-3.7V7.4c0-.6.4-1 1-1h1.7V3z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.82-2.47V9.79a5.69 5.69 0 1 0 4.91 5.63V9.13a7.34 7.34 0 0 0 4.3 1.38V7.42a4.28 4.28 0 0 1-3.24-1.6z" />
    </svg>
  );
}

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = (await res.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;

      if (!res.ok) {
        setStatus({
          type: "error",
          text: data?.error || "Please enter a valid email address.",
        });
        return;
      }

      setEmail("");
      setStatus({
        type: "success",
        text: data?.message || "Thank you for subscribing to our newsletter.",
      });
    } catch {
      setStatus({
        type: "error",
        text: "Unable to subscribe right now. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[820px]">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col overflow-hidden rounded-md shadow-sm sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address for newsletter"
            className="keep-light h-11 flex-1 border-0 bg-white px-4 text-sm text-black placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-inset focus:ring-[#1F7A4D]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="h-11 shrink-0 cursor-pointer whitespace-nowrap bg-[#1F7A4D] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#17603B] disabled:cursor-not-allowed disabled:opacity-75"
          >
            {submitting ? "Subscribing..." : "Subscribe to our Newsletter"}
          </button>
        </form>

        {status && (
          <p
            role="status"
            className={`mt-2.5 text-center text-xs font-medium ${
              status.type === "success" ? "text-[#A7F3D0]" : "text-red-200"
            }`}
          >
            {status.text}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm text-white/95">
          <span className="font-medium tracking-tight">Get in touch</span>
          <div className="flex items-center gap-3.5">
            <Link
              href="/contact"
              aria-label="Instagram"
              title="Instagram"
              className="text-white/90 transition-colors hover:text-[#A7F3D0]"
            >
              <InstagramIcon />
            </Link>
            <Link
              href="/contact"
              aria-label="Facebook"
              title="Facebook"
              className="text-white/90 transition-colors hover:text-[#A7F3D0]"
            >
              <FacebookIcon />
            </Link>
            <Link
              href="/contact"
              aria-label="TikTok"
              title="TikTok"
              className="text-white/90 transition-colors hover:text-[#A7F3D0]"
            >
              <TikTokIcon />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
