"use client";

import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, Copy, Mail, MessageCircle } from "lucide-react";

type InquiryMode = "donate" | "partner" | "contact";

export default function PublicInquiryForm({ mode }: { mode: InquiryMode }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [topic, setTopic] = useState(
    mode === "donate"
      ? "Sponsor a Starter Pig for a Family"
      : mode === "partner"
      ? "NGO / Institutional Partnership"
      : "General Project Inquiry"
  );
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const topicOptions =
    mode === "donate"
      ? [
          "Sponsor a Starter Pig for a Family",
          "Support Veterinary Care & Vaccines",
          "Support Cooperative Training & Housing",
          "Contribute to the Revolving Piglet Fund",
        ]
      : mode === "partner"
      ? [
          "NGO / Institutional Partnership",
          "Foundation or Grant Collaboration",
          "Corporate Social Impact Sponsorship",
          "Church or Faith-Based Community Support",
          "Community Organization Collaboration",
        ]
      : [
          "General Project Inquiry",
          "Community Visit or Field Information",
          "Beneficiary / Cooperative Question",
          "Media or Transparency Request",
        ];

  const subjectLine = `[Pig Project Rwanda - ${mode.toUpperCase()}] ${topic} from ${
    fullName || "Supporter"
  }`;

  const formattedBody = [
    `Topic: ${topic}`,
    `Name: ${fullName || "Not provided"}`,
    `Email: ${email || "Not provided"}`,
    organization ? `Organization: ${organization}` : null,
    "",
    `Message:`,
    message || "Please share details on how we can connect.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const mailtoHref = `mailto:pigprojectfund@gmail.com?subject=${encodeURIComponent(
    subjectLine
  )}&body=${encodeURIComponent(formattedBody)}`;

  const whatsappHref = `https://wa.me/250723729454?text=${encodeURIComponent(
    `${subjectLine}\n\n${formattedBody}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${subjectLine}\n\n${formattedBody}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-[#253752] bg-[#081426]/60 p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F68211] text-[#0B121E]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-isoko-display text-xl font-bold text-[#F5F7FB]">
              Inquiry Prepared Successfully
            </h3>
            <p className="mt-1 text-sm text-[#9BAAC0]">
              Send your prepared {mode === "donate" ? "donation pledge" : mode === "partner" ? "partnership proposal" : "message"} directly to our team via Email or WhatsApp so our coordinators respond within 24 hours.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-[#253752] bg-[#0B121E] p-4 text-xs text-[#F5F7FB] whitespace-pre-wrap leading-relaxed">
          {formattedBody}
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={mailtoHref}
            className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-4 py-2.5 text-xs font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all"
          >
            <Mail className="h-4 w-4" />
            <span>Send via Email</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#253752] bg-[#101A2B] px-4 py-2.5 text-xs font-semibold text-[#F5F7FB] hover:border-[#F68211] transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-[#FFB347]" />
            <span>Send via WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#253752] bg-[#101A2B] px-3.5 py-2.5 text-xs font-medium text-[#9BAAC0] hover:text-[#F5F7FB] hover:border-[#253752] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#FFB347]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied" : "Copy Text"}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs font-medium text-[#9BAAC0] hover:text-[#F68211] underline ml-auto cursor-pointer"
          >
            Edit Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F5F7FB]">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jean Paul Habimana"
            className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F5F7FB]">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@organization.org"
            className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F5F7FB]">
            {mode === "partner" ? "Organization / Institution" : "Organization (Optional)"}
          </label>
          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={
              mode === "partner"
                ? "NGO, Foundation, Company, or Church"
                : "Optional company or group"
            }
            className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F5F7FB]">
            {mode === "donate"
              ? "Support Area"
              : mode === "partner"
              ? "Partnership Focus"
              : "Inquiry Subject"}
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all cursor-pointer"
          >
            {topicOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[#F5F7FB]">
          {mode === "donate"
            ? "How would you like to contribute or connect? *"
            : mode === "partner"
            ? "Tell us about your organization and proposed collaboration *"
            : "Message *"}
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            mode === "donate"
              ? "Share the district, cooperative, or area of support you are interested in..."
              : mode === "partner"
              ? "Describe how your organization would like to support Pig Project Rwanda..."
              : "How can our team assist you?"
          }
          className="w-full rounded-lg border border-[#253752] bg-[#0B121E] px-3.5 py-2.5 text-sm text-[#F5F7FB] placeholder:text-[#6B7D96] focus:border-[#F68211] focus:outline-none focus:ring-2 focus:ring-[#F68211]/25 transition-all"
        />
      </div>

      <button
        type="submit"
        className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#F68211] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0B121E] hover:bg-[#DC6E06] transition-all shadow-lg shadow-[#F68211]/25 cursor-pointer"
      >
        <span>
          {mode === "donate"
            ? "Prepare Donation Inquiry"
            : mode === "partner"
            ? "Prepare Partnership Inquiry"
            : "Prepare Message"}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
