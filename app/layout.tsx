import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import Toaster from "@/components/Toaster";
import ServiceWorker from "@/components/ServiceWorker";

export const metadata: Metadata = {
  title: {
    default: "Aniqa · Product Tracker",
    template: "%s · Aniqa",
  },
  description:
    "A fast, mobile-first way to record views, orders and sales for every dress in your shop.",
  manifest: "/manifest.webmanifest",
  applicationName: "Aniqa",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Aniqa",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f3ee",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="relative mx-auto min-h-dvh w-full max-w-3xl pb-32">
          {children}
        </div>
        <BottomNav />
        <Toaster />
        <ServiceWorker />
      </body>
    </html>
  );
}
