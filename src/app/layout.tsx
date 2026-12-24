import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ClientBootstrap } from "@/components/ClientBootstrap";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Pig Project Rwanda | Empowering Families. Feeding Communities.",
  description:
    "Supporting vulnerable families in Rwanda through sustainable livestock distribution, community cooperatives, and a revolving pig fund.",
  icons: {
    icon: [
      { url: "/icon.png?v=4", sizes: "256x256", type: "image/png" },
      { url: "/favicon.ico?v=4", type: "image/x-icon" },
      { url: "/pplog-.png?v=4", type: "image/png" },
    ],
    shortcut: "/icon.png?v=4",
    apple: [
      { url: "/apple-icon.png?v=4", sizes: "180x180", type: "image/png" },
    ],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("pp_pref_theme");var theme=t==="dark"?"dark":"light";var r=document.documentElement;r.setAttribute("data-theme",theme);if(theme==="dark"){r.classList.add("dark");}else{r.classList.remove("dark");}var s=localStorage.getItem("pp_pref_text_size");if(s){r.setAttribute("data-text-size",s);}}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={plusJakarta.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen overflow-x-clip font-sans antialiased bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
        <AuthProvider>
          <ClientBootstrap />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
