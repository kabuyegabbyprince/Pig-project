import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail, MessageCircle, Phone, Clock } from "lucide-react";
import { ContactInquiryForm } from "@/components/public/ContactInquiryForm";

export const dynamic = "force-dynamic";

const contactMethods = [
  {
    icon: Mail,
    label: "Official Email",
    value: "pigprojectfund@gmail.com",
    href: "mailto:pigprojectfund@gmail.com",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp Support",
    value: "0723 729 454",
    href: "https://wa.me/250723729454",
  },
  {
    icon: Phone,
    label: "Telephone Line",
    value: "0781 219 911",
    href: "tel:+250781219911",
  },
];

export default function ContactPage() {
  return (
    <div className="isoko-site relative min-h-screen bg-[#0B121E] px-4 py-10 text-[#F5F7FB] sm:py-16 antialiased overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 0%, rgba(31,122,77,0.14), transparent 70%), radial-gradient(ellipse 45% 35% at 85% 90%, rgba(43,51,48,0.22), transparent 70%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#253752] bg-[#101A2B] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] isoko-page-enter">
        <div className="grid gap-0 lg:grid-cols-12">
          {/* Left panel */}
          <div className="keep-dark bg-[#2B3330] p-8 text-white sm:p-10 lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#34403A]">
            <div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A7F3D0] hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to website</span>
                </Link>
                <Link href="/" prefetch={false} className="keep-light inline-flex items-center rounded-xl bg-white px-2.5 py-1 shadow-xs transition-transform hover:scale-105">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pplog-.png?v=4" alt="Pig Project Rwanda" className="h-8 w-auto object-contain" />
                </Link>
              </div>

              <h1 className="font-isoko-display mt-8 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Get in touch with <span className="text-[#A7F3D0]">our team</span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#E5EAE7]">
                Whether you want to learn more about the Pig Project, support community revolving funds, or collaborate with our field staff, we are here to help.
              </p>

              <div className="mt-8 rounded-xl border border-white/15 bg-black/25 p-4.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A7F3D0]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Response Time</span>
                </div>
                <p className="mt-1 text-base font-bold text-white">Usually within 24 hours</p>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap gap-3">
              <a
                href="mailto:pigprojectfund@gmail.com"
                className="isoko-hover-glow inline-flex items-center gap-2 rounded-lg bg-[#1F7A4D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#17603B] transition-all shadow-lg shadow-[#1F7A4D]/25"
              >
                <span>Email Us Directly</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right panel */}
          <div className="p-8 sm:p-10 lg:col-span-7 bg-[#101A2B]">
            <h2 className="font-isoko-display text-2xl font-bold tracking-tight text-[#F5F7FB] mb-6">
              Contact Channels
            </h2>

            <div className="space-y-3">
              {contactMethods.map(({ icon: Icon, label, value, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  className="isoko-hover-lift group flex items-center justify-between gap-3 rounded-xl border border-[#253752] bg-[#0B121E] p-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1F7A4D]/15 text-[#166534] dark:text-[#86EFAC] group-hover:bg-[#1F7A4D] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9BAAC0]">{label}</div>
                      <div className="text-sm font-bold text-[#F5F7FB] sm:text-base break-all">{value}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-[#6B7D96] group-hover:text-[#166534] dark:group-hover:text-[#86EFAC] transition-colors">
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </a>
              ))}
            </div>

            <ContactInquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}
