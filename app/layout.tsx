import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toaster";

import TrustBanner from "@/components/layout/TrustBanner";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import { PostHogProvider } from "@/components/providers/PostHogProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport = {
  themeColor: "#0d9488",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1, // Good for PWA app-like feel
};

export const metadata: Metadata = {
  manifest: "/manifest.json",
  title: {
    default: "DesiJobs.in – Free Job Search in India | Find Jobs & Hire Talent",
    template: "%s | DesiJobs.in",
  },
  description: "India's free job portal. Find jobs in BPO, IT, Sales, Banking & more. Post jobs free. No subscription needed. Fast, mobile-first, and 100% free.",
  metadataBase: new URL("https://desijobs.in"),
  openGraph: {
    siteName: "DesiJobs.in",
    locale: "en_IN",
    type: "website",
    title: "DesiJobs.in – Free Job Search in India",
    description: "Search 10,000+ jobs across India for free. BPO, IT, Sales, Banking, Healthcare jobs in Mumbai, Delhi, Bangalore, Hyderabad and 200 more cities. Post jobs free.",
    url: "https://desijobs.in",
    images: [{ url: "https://desijobs.in/og-default.png", width: 1200, height: 630, alt: "DesiJobs.in – Free Job Portal India" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@desijobsin",
    title: "DesiJobs.in – Free Job Search in India",
    description: "Find local verified jobs in Delhi, Mumbai, Bengaluru & 200+ cities. 100% free, no placement fees.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <head>
        <script 
          async 
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9618240055606743" 
          crossOrigin="anonymous" 
        />
      </head>
      <body className="bg-surface font-sans text-gray-900 min-h-full flex flex-col">
        <TrustBanner />
        <PostHogProvider>
          <ToastProvider>
            <div className="min-h-screen flex flex-col justify-between">
              {children}
            </div>
            <MobileBottomNav />
            <InstallPrompt />
          </ToastProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
