import React from "react";
import Link from "next/link";
import { Check, ShieldAlert, Award, Globe, Heart } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "About Us — The Free Open-Source Job Portal | DesiJobs.in",
  description: "DesiJobs.in is India's 100% free, mobile-optimized, open-source job directory connecting blue-collar & entry-level seekers directly with recruiters without hidden charges.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        {/* Story Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
            🇮🇳 Made for Millions of Indian Workers
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900 font-display tracking-tight leading-tight">
            Our Mission: Free &amp; Fair Jobs for All
          </h1>
          <p className="mt-4 text-sm text-gray-550 font-medium leading-relaxed">
            DesiJobs.in is built as a lightweight, zero-cost, community-first initiative to eliminate placement scams, recruiter paywalls, and heavy internet bloat.
          </p>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-xs hover:border-brand-200 transition-all">
            <span className="h-10 w-10 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              ₹0
            </span>
            <h3 className="font-bold text-gray-900 font-display text-base mb-2">100% Free Forever</h3>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              We never charge job seekers for applications, nor recruiters for job postings. We do not restrict seeker contact details behind premium paywalls.
            </p>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-xs hover:border-emerald-200 transition-all">
            <span className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              🛡️
            </span>
            <h3 className="font-bold text-gray-900 font-display text-base mb-2">Strict Anti-Fraud Filters</h3>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Our automated system detects scam keywords (e.g. registration fees, processing charges) and queues questionable postings for manual verification within 15 minutes.
            </p>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-xs hover:border-blue-200 transition-all">
            <span className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              ⚡
            </span>
            <h3 className="font-bold text-gray-900 font-display text-base mb-2">Low-Bandwidth Optimization</h3>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              The site is designed to load instantly on slow 2G/3G connections and cheap Android phones. Toggle &quot;Low-Bandwidth Mode&quot; to stop dynamic components and save data!
            </p>
          </div>

          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-xs hover:border-purple-200 transition-all">
            <span className="h-10 w-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              🌐
            </span>
            <h3 className="font-bold text-gray-900 font-display text-base mb-2">Direct Contact Connect</h3>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              No middleman, no placement agents. Verified job seekers see the employer&apos;s direct phone and WhatsApp button to call or chat instantly.
            </p>
          </div>
        </div>

        {/* Our Manifesto Card */}
        <div className="bg-brand-600 rounded-3xl p-8 text-white mb-16 shadow-xl shadow-brand-500/10">
          <h2 className="text-xl font-bold font-display mb-4">The DesiJobs.in Manifesto</h2>
          <div className="space-y-4 text-xs font-semibold leading-relaxed opacity-90">
            <p>
              In India, millions of honest job seekers—telecallers, delivery boys, office boys, and drivers—lose hard-earned money to fake placement agencies asking for &quot;registration fees&quot; or &quot;laptop security deposits&quot;.
            </p>
            <p>
              Simultaneously, small business owners, retail shops, and startups struggle to hire staff because premium job portals charge thousands of rupees just to unlock candidate contact details.
            </p>
            <p>
              DesiJobs.in stands in the gap. We are a community-funded, open-source project. Our code is transparent, our platform is lightweight, and our service is free for life. We believe access to livelihood is a basic right.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-4 pt-4 border-t border-white/20">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Check className="h-4 w-4 bg-white/25 rounded-full p-0.5 text-white" />
              <span>No Credit Card Needed</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Check className="h-4 w-4 bg-white/25 rounded-full p-0.5 text-white" />
              <span>Direct Call / WhatsApp</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Check className="h-4 w-4 bg-white/25 rounded-full p-0.5 text-white" />
              <span>Anti-Scam Guaranteed</span>
            </div>
          </div>
        </div>

        {/* Safety Warning */}
        <div className="bg-red-50 border border-red-150 rounded-3xl p-6 flex flex-col sm:flex-row gap-4 items-start text-red-950 mb-12">
          <ShieldAlert className="h-8 w-8 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold font-display text-sm mb-1.5 text-red-950">🚨 Safety Alert: NEVER Pay Anyone!</h4>
            <p className="text-xs text-red-900/80 leading-relaxed font-semibold">
              DesiJobs is completely free. We will never ask you to pay for job listings, mock interviews, or registrations. If an employer listed on our platform asks for money, processing fees, or bank transfers, **do not pay**! Stop contact immediately and report the job using our scam report button on the details page.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center bg-white border border-gray-150 rounded-3xl p-8 max-w-md mx-auto">
          <h3 className="font-bold text-gray-900 mb-2">Ready to take the next step?</h3>
          <p className="text-xs text-gray-500 font-medium mb-6">
            Get hired or post an open vacancy in less than 2 minutes.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/jobs"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs shadow-sm transition-all"
            >
              Find a Job
            </Link>
            <Link
              href="/post-job"
              className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-xl text-xs transition-all"
            >
              Post Free Vacancy
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
