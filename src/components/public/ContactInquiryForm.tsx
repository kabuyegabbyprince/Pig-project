"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function ContactInquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !email.trim()) {
      setErrorMsg("Full name and email address are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          inquiryType: "Contact Support",
          message,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send your message.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setErrorMsg("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] p-6 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4E6] text-[#B85600]">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-base font-bold text-[#101827]">Message sent</h3>
        <p className="mt-1 text-xs text-[#556172]">
          Thank you for reaching out. Our coordination team will reply within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setEmail("");
            setMessage("");
          }}
          className="mt-4 rounded-full border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#101827] hover:border-[#F68211] cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4 border-t border-slate-100 pt-6">
      <h3 className="text-sm font-bold text-[#101827]">Send an inquiry</h3>
      {errorMsg && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#101827] outline-none transition focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
            placeholder="Jean Paul"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#101827] outline-none transition focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
            placeholder="jp@example.com"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Message
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#101827] outline-none transition focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
          placeholder="How can we assist you or collaborate?"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-lg bg-[#101827] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1f2937] disabled:opacity-60 transition-colors shadow-xs cursor-pointer"
      >
        <span>{submitting ? "Sending..." : "Send Message"}</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#F68211]" />
      </button>
    </form>
  );
}
