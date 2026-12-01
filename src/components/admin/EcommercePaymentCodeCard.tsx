"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Loader2, Save, Smartphone } from "lucide-react";
import { updateEcommercePaymentCode } from "@/app/actions/ecommerce";

export function EcommercePaymentCodeCard({
  initialPaymentCode,
  initialPaymentLabel,
}: {
  initialPaymentCode: string;
  initialPaymentLabel: string;
}) {
  const [paymentCode, setPaymentCode] = useState(initialPaymentCode);
  const [paymentLabel, setPaymentLabel] = useState(initialPaymentLabel);
  const [savedCode, setSavedCode] = useState(initialPaymentCode);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleCopy = async () => {
    if (!savedCode) return;
    try {
      await navigator.clipboard.writeText(savedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const formData = new FormData();
    formData.set("paymentCode", paymentCode);
    formData.set("paymentLabel", paymentLabel);

    startTransition(async () => {
      const res = await updateEcommercePaymentCode(formData);
      if (res.success) {
        setSavedCode(paymentCode.trim());
        setFeedback({
          type: "ok",
          text: "E-Commerce Checkout Payment Code saved. Buyers will now see this code at checkout.",
        });
      } else {
        setFeedback({
          type: "err",
          text: res.error || "Failed to update E-Commerce Payment Code.",
        });
      }
    });
  };

  return (
    <section className="rounded-2xl border border-orange-200/80 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#FF8A00]">
            <Smartphone className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#101827]">
              Checkout Payment Code (Displayed to Buyers)
            </h2>
            <p className="text-xs text-slate-500">
              Set the official MoMo Merchant Code or Phone Number buyers must pay to before attaching their paid SMS or screenshot proof.
            </p>
          </div>
        </div>

        {savedCode ? (
          <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-1.5">
            <span className="text-[11px] font-medium text-slate-600">Active Code:</span>
            <span className="font-mono text-xs font-extrabold text-[#101827]">{savedCode}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded p-1 text-[#FF8A00] hover:bg-orange-100 cursor-pointer"
              title="Copy payment code"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        ) : (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
            Not Set Yet
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-orange-200 bg-orange-50 text-[#101827]"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Pay To Code (MoMo / Merchant / Phone) *
          </label>
          <input
            required
            value={paymentCode}
            onChange={(e) => setPaymentCode(e.target.value)}
            placeholder="e.g. *182*8*1*123456# or 0788..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-[#101827] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Account / Recipient Name
          </label>
          <input
            value={paymentLabel}
            onChange={(e) => setPaymentLabel(e.target.value)}
            placeholder="e.g. Gebyian Network — Pig Project Rwanda"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#101827] focus:border-[#FF8A00] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#101827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f2937] disabled:opacity-50 cursor-pointer transition"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF8A00]" />
            ) : (
              <Save className="h-3.5 w-3.5 text-[#FF8A00]" />
            )}
            <span>{isPending ? "Saving..." : "Save Payment Code"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
