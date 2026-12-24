"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  MessageSquareText,
  Minus,
  Package,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Trash2,
  Wallet,
  Wheat,
  X,
} from "lucide-react";
import { formatRwf } from "@/lib/format-rwf";
import { SafePublicImage } from "@/components/public/ImageUnavailableCard";

export type StorefrontProduct = {
  id: string;
  name: string;
  description: string | null;
  price: string;
  isNegotiable?: boolean;
  effectivePrice: string;
  hasActiveDiscount: boolean;
  discountPercent: number;
  discountLabel: string | null;
  stock: number;
  lowStockThreshold: number;
  category: string;
  storeSection: "ANIMALS" | "ANIMAL_FOOD";
  imageUrl: string | null;
  sourcePigTag: string | null;
};

type CartItem = {
  product: StorefrontProduct;
  quantity: number;
};

type SectionTab = "ALL" | "ANIMALS" | "ANIMAL_FOOD" | "DISCOUNTS";

export type StorefrontPaymentConfig = {
  paymentCode: string;
  paymentLabel: string;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read screenshot file."));
    reader.readAsDataURL(file);
  });
}

async function prepareProofImageDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.size <= 1.2 * 1024 * 1024 || file.type === "image/gif") {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function StorefrontClient({
  initialProducts,
  tableMissing,
  paymentConfig = {
    paymentCode: "",
    paymentLabel: "Gebyian Network — Pig Project Rwanda",
  },
}: {
  initialProducts: StorefrontProduct[];
  tableMissing: boolean;
  paymentConfig?: StorefrontPaymentConfig;
}) {
  const [products, setProducts] = useState<StorefrontProduct[]>(initialProducts);
  const [activeSection, setActiveSection] = useState<SectionTab>("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("MTN MoMo");
  const [paymentReference, setPaymentReference] = useState("");
  const [proofMode, setProofMode] = useState<"MESSAGE" | "IMAGE">("MESSAGE");
  const [paymentProofMessage, setPaymentProofMessage] = useState("");
  const [paymentProofImage, setPaymentProofImage] = useState("");
  const [proofImageName, setProofImageName] = useState("");
  const [processingImage, setProcessingImage] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalAmount: string;
    discountTotal?: string;
    paymentMethod: string;
    paymentCode?: string | null;
  } | null>(null);

  const sectionCounts = useMemo(() => {
    return {
      ALL: products.length,
      ANIMALS: products.filter((p) => p.storeSection === "ANIMALS").length,
      ANIMAL_FOOD: products.filter((p) => p.storeSection === "ANIMAL_FOOD").length,
      DISCOUNTS: products.filter((p) => p.hasActiveDiscount).length,
    };
  }, [products]);

  const sectionFiltered = useMemo(() => {
    return products.filter((p) => {
      if (activeSection === "ANIMALS" && p.storeSection !== "ANIMALS") return false;
      if (activeSection === "ANIMAL_FOOD" && p.storeSection !== "ANIMAL_FOOD") return false;
      if (activeSection === "DISCOUNTS" && !p.hasActiveDiscount) return false;
      return true;
    });
  }, [products, activeSection]);

  const categories = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    for (const p of sectionFiltered) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [sectionFiltered]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectionFiltered.filter((p) => {
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !(p.description || "").toLowerCase().includes(q) &&
        !(p.sourcePigTag || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sectionFiltered, selectedCategory, searchQuery]);

  const cartSummary = useMemo(() => {
    let subtotal = 0;
    let total = 0;
    for (const item of cart) {
      subtotal += Number(item.product.price) * item.quantity;
      total += Number(item.product.effectivePrice) * item.quantity;
    }
    const discountSavings = Math.max(0, subtotal - total);
    return { subtotal, total, discountSavings };
  }, [cart]);

  const addToCart = (product: StorefrontProduct) => {
    setError("");
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(next, item.product.stock) };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const isCashOnDelivery = /cash/i.test(paymentMethod);
  const activePaymentCode = paymentConfig.paymentCode.trim();
  const activePaymentLabel =
    paymentConfig.paymentLabel.trim() || "Gebyian Network — Pig Project Rwanda";

  const handleCopyPaymentCode = async () => {
    if (!activePaymentCode) return;
    try {
      await navigator.clipboard.writeText(activePaymentCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleProofFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image screenshot (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Screenshot image must be 10 MB or smaller.");
      return;
    }
    setProcessingImage(true);
    try {
      const prepared = await prepareProofImageDataUrl(file);
      setPaymentProofImage(prepared);
      setProofImageName(file.name);
    } catch {
      setError("Could not read screenshot image. Please try another file.");
    } finally {
      setProcessingImage(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const hasProof = Boolean(
      paymentProofMessage.trim() || paymentProofImage || paymentReference.trim()
    );
    if (!isCashOnDelivery && !hasProof) {
      setError(
        "Please attach payment proof: paste your paid confirmation message or upload a payment screenshot image."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/ecommerce/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          paymentMethod,
          paymentCode: activePaymentCode || undefined,
          paymentReference: paymentReference.trim() || undefined,
          paymentProofMessage: paymentProofMessage.trim() || undefined,
          paymentProofImage: paymentProofImage || undefined,
          notes,
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order.");
      } else {
        setConfirmedOrder(data.order);
        const orderedMap = new Map(cart.map((c) => [c.product.id, c.quantity]));
        setProducts((prev) =>
          prev.map((p) => {
            const qty = orderedMap.get(p.id) ?? 0;
            return { ...p, stock: Math.max(0, p.stock - qty) };
          })
        );
        setCart([]);
        setNotes("");
        setPaymentReference("");
        setPaymentProofMessage("");
        setPaymentProofImage("");
        setProofImageName("");
      }
    } catch {
      setError("Network error submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSectionChange = (tab: SectionTab) => {
    setActiveSection(tab);
    setSelectedCategory("ALL");
  };

  return (
    <div className="isoko-site isoko-dashboard-content min-h-screen w-full overflow-x-clip bg-[#0B121E] text-[#F5F7FB]">
      {/* Header */}
      <header className="border-b border-[#253752] bg-[#101A2B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" prefetch={false} aria-label="Pig Project Rwanda home" className="keep-light flex items-center shrink-0 rounded-lg bg-white px-2 py-1 border border-[#C7D4CC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pplog-.png?v=4" alt="Pig Project Rwanda" className="h-8 w-auto object-contain" />
            </Link>
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#253752] bg-[#162338] px-3 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#1F7A4D] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#166534] dark:text-[#86EFAC]" />
              <span>Back to Home</span>
            </Link>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#166534] dark:text-[#86EFAC]">
                Pig Project Rwanda &bull; Gebyian Website
              </p>
              <h1 className="font-isoko-display text-lg sm:text-xl font-bold text-[#F5F7FB]">
                Gebyian Network Marketplace
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/store/track"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#253752] bg-[#162338] px-3.5 py-2 text-xs font-semibold text-[#F5F7FB] hover:border-[#1F7A4D] transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-[#166534] dark:text-[#86EFAC]" />
              <span>Track My Order</span>
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className="isoko-hover-glow inline-flex items-center gap-1.5 rounded-xl bg-[#1F7A4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#17603B] transition-colors"
            >
              <span>Staff Login</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="isoko-page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tableMissing ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            The livestock store is temporarily unavailable while inventory is being updated. Please check back soon.
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3 items-start">
            {/* Catalog Grid */}
            <div className="lg:col-span-2 space-y-5">
              {/* Two-Part Division Tabs + Search */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSectionChange("ALL")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        activeSection === "ALL"
                          ? "bg-[#1F7A4D] text-white"
                          : "border border-slate-200 bg-slate-50 text-[#0A0D0B] hover:border-[#1F7A4D]"
                      }`}
                    >
                      <ShoppingBag className={`h-3.5 w-3.5 ${activeSection === "ALL" ? "text-white" : "text-[#1F7A4D]"}`} />
                      <span>All ({sectionCounts.ALL})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSectionChange("ANIMALS")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        activeSection === "ANIMALS"
                          ? "bg-[#1F7A4D] text-white"
                          : "border border-slate-200 bg-slate-50 text-[#0A0D0B] hover:border-[#1F7A4D]"
                      }`}
                    >
                      <Tag className={`h-3.5 w-3.5 ${activeSection === "ANIMALS" ? "text-white" : "text-[#1F7A4D]"}`} />
                      <span>Animals &amp; Livestock ({sectionCounts.ANIMALS})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSectionChange("ANIMAL_FOOD")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        activeSection === "ANIMAL_FOOD"
                          ? "bg-[#1F7A4D] text-white"
                          : "border border-slate-200 bg-slate-50 text-[#0A0D0B] hover:border-[#1F7A4D]"
                      }`}
                    >
                      <Wheat className={`h-3.5 w-3.5 ${activeSection === "ANIMAL_FOOD" ? "text-white" : "text-[#1F7A4D]"}`} />
                      <span>Animal Food &amp; Feed ({sectionCounts.ANIMAL_FOOD})</span>
                    </button>
                    {sectionCounts.DISCOUNTS > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSectionChange("DISCOUNTS")}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                          activeSection === "DISCOUNTS"
                            ? "bg-[#1F7A4D] text-white"
                            : "border border-[#C7D4CC] bg-[#EAF6EE] text-[#166534] hover:bg-[#D6EFE0]"
                        }`}
                      >
                        <Percent className="h-3.5 w-3.5" />
                        <span>On Sale ({sectionCounts.DISCOUNTS})</span>
                      </button>
                    )}
                  </div>

                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pigs, tags, feed..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs text-[#0A0D0B] focus:border-[#1F7A4D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Category Filter */}
                {categories.length > 2 && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          selectedCategory === cat
                            ? "bg-[#1F7A4D] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-[#1F7A4D] hover:text-[#166534]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  <Package className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                  No products are currently available matching your filter.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {filteredProducts.map((product) => {
                    const inCartQty = cart.find((c) => c.product.id === product.id)?.quantity ?? 0;
                    const isStockedOut = product.stock === 0;
                    const maxReached = isStockedOut || inCartQty >= product.stock;
                    const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;

                    return (
                      <div
                        key={product.id}
                        className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
                          isStockedOut
                            ? "border-rose-200/80 opacity-85"
                            : "border-slate-200 hover:border-[#1F7A4D]/60"
                        }`}
                      >
                        <div>
                          <div className="mb-3 h-40 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                            <SafePublicImage
                              src={product.imageUrl}
                              alt={product.name}
                              fallbackLabel={product.name}
                              className="h-full w-full object-cover"
                              fallbackClassName="h-full w-full border-0 rounded-none"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                  product.storeSection === "ANIMAL_FOOD"
                                    ? "bg-[#ECEFEF] text-[#0A0D0B]"
                                    : "bg-[#D6EFE0] text-[#166534]"
                                }`}
                              >
                                {product.storeSection === "ANIMAL_FOOD" ? "Animal Food" : "Animals"}
                              </span>
                              <span className="inline-flex rounded-md border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                {product.category}
                              </span>
                            </div>

                            {isStockedOut ? (
                              <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-extrabold text-rose-700">
                                STOCKED OUT
                              </span>
                            ) : (
                              <span
                                className={`text-[11px] font-bold ${
                                  isLowStock ? "text-[#166534]" : "text-slate-500"
                                }`}
                              >
                                {isLowStock ? `Only ${product.stock} left!` : `${product.stock} in stock`}
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 flex items-start justify-between gap-2">
                            <h2 className="text-base font-bold text-[#0A0D0B]">{product.name}</h2>
                            {product.hasActiveDiscount && (
                              <span className="shrink-0 rounded-md bg-[#1F7A4D] px-2 py-0.5 text-[11px] font-extrabold text-white">
                                -{product.discountPercent}%{product.discountLabel ? ` · ${product.discountLabel}` : ""}
                              </span>
                            )}
                          </div>

                          {product.sourcePigTag && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534]">
                              <Tag className="h-3 w-3" />
                              Vet-Cleared Tag: {product.sourcePigTag}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                            {product.description || "Verified cooperative farm product."}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                          <div>
                            {product.hasActiveDiscount ? (
                              <div className="flex flex-col">
                                <span className="text-[11px] text-slate-400 line-through">
                                  {formatRwf(product.price)}
                                </span>
                                <span className="text-base font-extrabold text-[#166534]">
                                  {formatRwf(product.effectivePrice)}
                                </span>
                              </div>
                            ) : (
                              <p className="text-base font-bold text-[#0A0D0B]">
                                {formatRwf(product.price)}
                              </p>
                            )}
                            {product.isNegotiable && (
                              <span className="mt-0.5 inline-flex rounded border border-[#C7D4CC] bg-[#EAF6EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#166534]">
                                Bargainable
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={maxReached}
                            onClick={() => addToCart(product)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F7A4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#17603B] disabled:opacity-45 cursor-pointer transition"
                          >
                            {!isStockedOut && <Plus className="h-3.5 w-3.5 text-white" />}
                            <span>
                              {isStockedOut ? "Stocked Out" : maxReached ? "Max Stock" : "Add to Cart"}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cart & Checkout Panel */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 lg:sticky lg:top-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4.5 w-4.5 text-[#1F7A4D]" />
                  <h2 className="text-base font-bold text-[#0A0D0B]">Your Order Cart</h2>
                </div>
                <span className="rounded-lg bg-[#EAF6EE] px-2.5 py-0.5 text-xs font-bold text-[#166534]">
                  {cart.reduce((s, c) => s + c.quantity, 0)} items
                </span>
              </div>

              {confirmedOrder && (
                <div className="rounded-xl border border-[#C7D4CC] bg-[#EAF6EE] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[#0A0D0B] font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#1F7A4D]" />
                    <span>Order Placed: {confirmedOrder.orderNumber}</span>
                  </div>
                  <p className="text-xs text-slate-700">
                    Total: {formatRwf(confirmedOrder.totalAmount)} ({confirmedOrder.paymentMethod}).
                    Project Manager (Gebyian) has been notified to confirm dispatch.
                  </p>
                  <Link
                    href={`/store/track?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#166534] underline"
                  >
                    Track Order Status →
                  </Link>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}

              {cart.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  <ShoppingBag className="mx-auto h-7 w-7 text-slate-400 mb-1.5" />
                  Select animals or feed products from the catalog to start your order.
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#101827] truncate">{item.product.name}</p>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="font-semibold text-[#166534]">
                              {formatRwf(item.product.effectivePrice)}
                            </span>
                            {item.product.hasActiveDiscount && (
                              <span className="text-slate-400 line-through">
                                {formatRwf(item.product.price)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, -1)}
                            className="rounded border border-slate-200 p-1 hover:bg-white cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, 1)}
                            className="rounded border border-slate-200 p-1 hover:bg-white cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="ml-1 text-rose-600 hover:text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs">
                    {cartSummary.discountSavings > 0 && (
                      <>
                        <div className="flex items-center justify-between text-slate-500">
                          <span>Subtotal</span>
                          <span>{formatRwf(cartSummary.subtotal)}</span>
                        </div>
                        <div className="flex items-center justify-between font-semibold text-[#166534]">
                          <span>Discount Savings</span>
                          <span>-{formatRwf(cartSummary.discountSavings)}</span>
                        </div>
                      </>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold uppercase text-slate-600">Order Total</span>
                      <span className="text-lg font-extrabold text-[#0A0D0B]">
                        {formatRwf(cartSummary.total)}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-3 border-t border-slate-200 pt-4">
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    />
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Telephone (e.g. 0788...) *"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    />
                    <input
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Delivery District / Sector / Cell"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    >
                      <option value="MTN MoMo">MTN Mobile Money</option>
                      <option value="Airtel Money">Airtel Money</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash on Delivery">Cash on Farm Pickup / Delivery</option>
                    </select>

                    {/* Manager-Configured Pay-To Code */}
                    {!isCashOnDelivery && (
                      <div className="rounded-xl border border-[#C7D4CC] bg-[#EAF6EE] p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#166534]">
                            <Wallet className="h-3.5 w-3.5" />
                            <span>Pay To Code</span>
                          </span>
                          {activePaymentCode && (
                            <button
                              type="button"
                              onClick={handleCopyPaymentCode}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#C7D4CC] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0A0D0B] hover:border-[#1F7A4D] cursor-pointer"
                            >
                              {copiedCode ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3 text-[#1F7A4D]" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                        {activePaymentCode ? (
                          <div>
                            <p className="font-mono text-sm font-extrabold text-[#0A0D0B] break-all">
                              {activePaymentCode}
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {activePaymentLabel} &bull; Pay{" "}
                              <span className="font-bold text-[#0A0D0B]">
                                {formatRwf(cartSummary.total)}
                              </span>{" "}
                              using this code, then attach proof below.
                            </p>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-700">
                            Manager payment code has not been published yet. Pay using official
                            Gebyian merchant details and attach your payment proof below.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Payment Proof Section (Paid Message OR Screenshot Image) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#0A0D0B]">
                          Payment Proof {isCashOnDelivery ? "(Optional for Cash)" : "*"}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Paid message or screenshot
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProofMode("MESSAGE")}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                            proofMode === "MESSAGE"
                              ? "bg-[#1F7A4D] text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-[#1F7A4D]"
                          }`}
                        >
                          <MessageSquareText className={`h-3.5 w-3.5 ${proofMode === "MESSAGE" ? "text-white" : "text-[#1F7A4D]"}`} />
                          <span>Paid Message</span>
                          {paymentProofMessage.trim() && (
                            <CheckCircle2 className="h-3 w-3 text-[#A7F3D0]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setProofMode("IMAGE")}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                            proofMode === "IMAGE"
                              ? "bg-[#1F7A4D] text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-[#1F7A4D]"
                          }`}
                        >
                          <ImagePlus className={`h-3.5 w-3.5 ${proofMode === "IMAGE" ? "text-white" : "text-[#1F7A4D]"}`} />
                          <span>Screenshot</span>
                          {paymentProofImage && (
                            <CheckCircle2 className="h-3 w-3 text-[#A7F3D0]" />
                          )}
                        </button>
                      </div>

                      {proofMode === "MESSAGE" ? (
                        <textarea
                          rows={3}
                          value={paymentProofMessage}
                          onChange={(e) => setPaymentProofMessage(e.target.value)}
                          placeholder="Paste the MTN MoMo / Airtel Money / Bank paid confirmation SMS here..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                        />
                      ) : (
                        <div className="space-y-2">
                          <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-4 text-center hover:border-[#1F7A4D] transition">
                            {processingImage ? (
                              <Loader2 className="h-5 w-5 animate-spin text-[#1F7A4D]" />
                            ) : (
                              <ImagePlus className="h-5 w-5 text-[#1F7A4D]" />
                            )}
                            <span className="text-[11px] font-semibold text-[#0A0D0B]">
                              {processingImage
                                ? "Preparing screenshot..."
                                : proofImageName
                                ? `Selected: ${proofImageName}`
                                : "Click to upload payment screenshot"}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              PNG, JPG, or WEBP
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProofFileChange}
                              className="sr-only"
                            />
                          </label>

                          {paymentProofImage && (
                            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={paymentProofImage}
                                alt="Payment proof screenshot"
                                className="max-h-36 w-full rounded-lg object-contain bg-slate-50"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setPaymentProofImage("");
                                  setProofImageName("");
                                }}
                                aria-label="Remove payment screenshot"
                                className="absolute right-2.5 top-2.5 rounded-full bg-[#2B3330]/85 p-1 text-white hover:bg-rose-600 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <input
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="Transaction ID / Reference (optional)"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono focus:border-[#1F7A4D] focus:outline-none"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Order notes (optional)"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1F7A4D] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting || processingImage}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F7A4D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#17603B] disabled:opacity-50 cursor-pointer transition"
                    >
                      {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />}
                      <span>{submitting ? "Submitting Order..." : "Place Order"}</span>
                    </button>
                  </form>
                </>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
