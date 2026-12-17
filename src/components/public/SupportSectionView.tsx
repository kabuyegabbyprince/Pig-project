"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, HeartHandshake, ShoppingBag } from "lucide-react";
import { GEBYIAN_WEBSITE_URL } from "@/lib/config";
import type {
  PublicPaymentInfo,
  PublicStoreProductSummary,
} from "@/lib/public-portal-types";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

interface SupportSectionViewProps {
  paymentInfo: PublicPaymentInfo;
  onNavigateView: (hash: string) => void;
}

export function SupportSectionView({
  paymentInfo: initialPaymentInfo,
  onNavigateView,
}: SupportSectionViewProps) {
  const [fetchedPaymentInfo, setFetchedPaymentInfo] = useState<PublicPaymentInfo | null>(null);
  const paymentInfo = fetchedPaymentInfo ?? initialPaymentInfo;
  const [storeProducts, setStoreProducts] = useState<PublicStoreProductSummary[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("Funding partnership");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;

    async function syncSupportApis() {
      try {
        const [payRes, prodRes] = await Promise.all([
          fetch("/api/ecommerce/payment-config", { cache: "no-store" }),
          fetch("/api/ecommerce/products?inStockOnly=true", { cache: "no-store" }),
        ]);

        if (payRes.ok && active) {
          const payJson = (await payRes.json()) as {
            paymentCode?: string;
            paymentLabel?: string;
          };
          setFetchedPaymentInfo({
            paymentCode: payJson.paymentCode ?? initialPaymentInfo.paymentCode,
            paymentLabel: payJson.paymentLabel ?? initialPaymentInfo.paymentLabel,
          });
        }

        if (prodRes.ok && active) {
          const prodJson = (await prodRes.json()) as {
            products?: PublicStoreProductSummary[];
          };
          if (Array.isArray(prodJson.products)) {
            setStoreProducts(prodJson.products.slice(0, 3));
          }
        }
      } catch {
        // Retain SSR paymentInfo silently if offline
      }
    }

    syncSupportApis();
    return () => {
      active = false;
    };
  }, [initialPaymentInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim()) {
      setErrorMsg("Please enter your name/organisation and email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, inquiryType, message }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit inquiry right now.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setErrorMsg("Network error while sending your inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Donate Section */}
      <section id="donate" className="py-14 sm:py-16">
        <div className="mx-auto max-w-[1120px] px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#B85600]">
            Donate
          </p>
          <h1 className="ppr-display mt-2 text-3xl sm:text-4xl text-[#101827] text-balance">
            Give a family a start
          </h1>
          <p className="mt-3 max-w-xl text-base text-[#556172]">
            Each pig we give is returned as two and passed on to new families. Choose how
            you would like to help.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: "Give a pig",
                description:
                  "Place a healthy pig with a rural family starting out in the revolving fund.",
                preset: "Donate pigs",
              },
              {
                title: "Support a cooperative",
                description:
                  "Help cooperatives strengthen veterinary care, animal feed, and farmer training.",
                preset: "Funding partnership",
              },
              {
                title: "Give regularly",
                description:
                  "Steady monthly or seasonal support so the community livestock cycle never stops.",
                preset: "Funding partnership",
              },
            ].map((option) => (
              <div
                key={option.title}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6"
              >
                <div>
                  <h2 className="ppr-display text-xl text-[#101827]">{option.title}</h2>
                  <p className="mt-2 text-sm text-[#556172] leading-relaxed">
                    {option.description}
                  </p>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryType(option.preset);
                      const partnerEl = document.getElementById("partner");
                      if (partnerEl) partnerEl.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#101827]/20 px-4 py-2 text-sm font-semibold text-[#101827] hover:border-[#F68211] hover:bg-[#FFF4E6] transition-colors cursor-pointer"
                  >
                    <span>Contact us to give</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#B85600]" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF4E6] text-[#B85600]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#101827]">
                  {paymentInfo.paymentLabel}
                </p>
                <p className="text-xs text-[#556172] mt-0.5">
                  {paymentInfo.paymentCode
                    ? `Verified Mobile Money / Payment Code: ${paymentInfo.paymentCode}`
                    : "Direct support channels are coordinated through our finance team and contact office."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={GEBYIAN_WEBSITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#556172] hover:text-[#101827] transition-colors"
              >
                <span>Gebyian Website</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <Link
                href="/store"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B85600] hover:text-[#101827] transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Browse Livestock Store</span>
              </Link>
              <Link
                href="/contact"
                className="rounded-full bg-[#101827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] transition-colors"
              >
                Direct Contact
              </Link>
            </div>
          </div>

          {storeProducts.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="ppr-display text-2xl text-[#101827]">
                  Available in the Livestock & Feed Store
                </h2>
                <Link
                  href="/store"
                  className="text-xs font-semibold text-[#B85600] hover:text-[#101827]"
                >
                  Open full storefront →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {storeProducts.map((item) => (
                  <Link
                    key={item.id}
                    href="/store"
                    className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white hover:border-[#F68211]/60 transition-all"
                  >
                    <div className="h-36 w-full overflow-hidden bg-[#F2F4F7]">
                      <SafePublicImage
                        src={item.imageUrl}
                        alt={item.name}
                        fallbackLabel={item.name}
                        className="h-full w-full object-cover"
                        fallbackClassName="h-full w-full border-0 rounded-none"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#B85600]">
                          {item.category}
                        </span>
                        <span className="text-xs text-[#556172] tabular-nums">
                          {item.stock} in stock
                        </span>
                      </div>
                      <p className="ppr-display text-lg text-[#101827] mt-1 group-hover:text-[#B85600] transition-colors">
                        {item.name}
                      </p>
                      <p className="text-sm font-semibold text-[#101827] mt-2 tabular-nums">
                        {Number(item.effectivePrice).toLocaleString()} RWF
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Partner With Us Section */}
      <section id="partner" className="bg-[#F2F4F7] border-t border-[#E2E8F0] py-14 sm:py-16">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#B85600]">
                Partner with us
              </p>
              <h2 className="ppr-display mt-2 text-3xl sm:text-4xl text-[#101827] text-balance">
                Help the cycle continue
              </h2>
              <p className="mt-3 text-base text-[#556172] leading-relaxed">
                Rural families lack the assets to build a stable income. We give each
                family one pig; they return two, and those go to new families. Your support
                places more pigs with more families.
              </p>

              <div className="mt-7 space-y-4">
                {[
                  {
                    step: "1",
                    title: "Discover",
                    body: (
                      <button
                        type="button"
                        onClick={() => onNavigateView("home")}
                        className="text-sm font-semibold text-[#B85600] hover:underline cursor-pointer"
                      >
                        Our mission
                      </button>
                    ),
                  },
                  {
                    step: "2",
                    title: "Explore",
                    body: (
                      <span className="text-sm text-[#556172]">
                        <button
                          type="button"
                          onClick={() => onNavigateView("impact")}
                          className="font-semibold text-[#B85600] hover:underline cursor-pointer"
                        >
                          Our impact
                        </button>{" "}
                        and{" "}
                        <button
                          type="button"
                          onClick={() => onNavigateView("cooperatives")}
                          className="font-semibold text-[#B85600] hover:underline cursor-pointer"
                        >
                          communities
                        </button>
                      </span>
                    ),
                  },
                  {
                    step: "3",
                    title: "Contact us",
                    body: (
                      <span className="text-sm text-[#556172]">
                        Send the partnership inquiry form
                      </span>
                    ),
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101827] text-sm font-bold text-[#FE940D]">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#101827]">{item.title}</p>
                      <div>{item.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7">
                {submitted ? (
                  <div className="py-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF4E6] text-[#B85600]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h3 className="ppr-display mt-4 text-2xl text-[#101827]">
                      Thank you
                    </h3>
                    <p className="mt-2 text-sm text-[#556172]">
                      Your partnership inquiry has been sent to our coordination team. We
                      typically respond within 24 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName("");
                        setEmail("");
                        setMessage("");
                      }}
                      className="mt-5 rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#101827] hover:border-[#F68211] cursor-pointer"
                    >
                      Send another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="ppr-display text-2xl text-[#101827]">
                      Partnership inquiry
                    </h3>

                    {errorMsg && (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#101827] mb-1.5">
                        Name or organisation
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name or organisation"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#101827] outline-none focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#101827] mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@organisation.org"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#101827] outline-none focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#101827] mb-1.5">
                        Support focus
                      </label>
                      <select
                        value={inquiryType}
                        onChange={(e) => setInquiryType(e.target.value)}
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#101827] outline-none focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
                      >
                        <option value="Funding partnership">Funding partnership</option>
                        <option value="Donate pigs">Donate pigs</option>
                        <option value="Technical support">Technical support</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#101827] mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share how you would like to partner or support families"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#101827] outline-none focus:border-[#F68211] focus:ring-2 focus:ring-[#F68211]/20"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-[#101827] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? "Sending inquiry..." : "Send inquiry"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
