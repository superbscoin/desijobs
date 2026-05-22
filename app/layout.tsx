import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toaster";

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

export const metadata: Metadata = {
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
      <body className="bg-surface font-sans text-gray-900 min-h-full flex flex-col">
        <ToastProvider>
          <div className="min-h-screen flex flex-col justify-between">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
