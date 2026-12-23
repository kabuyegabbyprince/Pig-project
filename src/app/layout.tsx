import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ClientBootstrap } from "@/components/ClientBootstrap";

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
      { url: "/icon.png?v=3", sizes: "256x256", type: "image/png" },
      { url: "/favicon.ico?v=3", type: "image/x-icon" },
      { url: "/pplog-.png?v=3", type: "image/png" },
    ],
    shortcut: "/icon.png?v=3",
    apple: [
      { url: "/apple-icon.png?v=3", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen overflow-x-clip font-sans antialiased bg-[#0B121E] text-[#F5F7FB]">
        <AuthProvider>
          <ClientBootstrap />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
