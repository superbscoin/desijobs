"use client";

import { Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

export default function FoundersNote() {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const textToShare = "Found a 100% free job portal built by an Indian for Indians — no fees, no fraud. Check desijobs.in 🇮🇳";
    
    // Check if Web Share API is available (usually mobile)
    if (navigator.share) {
      navigator.share({
        title: "DesiJobs.in",
        text: textToShare,
      }).catch(console.error);
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(textToShare);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="py-12 md:py-20 bg-white">
      <div className="container mx-auto max-w-4xl px-4">
        <h2 className="text-3xl font-extrabold font-display text-gray-900 mb-8 text-center">
          Why We Built This
        </h2>
        
        <div className="bg-[#FFFDF5] border border-gray-200/50 rounded-3xl p-6 md:p-10 shadow-sm relative overflow-hidden flex flex-col md:flex-row gap-8 items-start">
          {/* Subtle India flag accent line */}
          <div className="absolute top-0 bottom-0 left-0 w-1.5 flex flex-col">
            <div className="h-1/3 bg-[#FF9933]"></div>
            <div className="h-1/3 bg-white"></div>
            <div className="h-1/3 bg-[#138808]"></div>
          </div>

          {/* Avatar/Photo */}
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="h-24 w-24 md:h-32 md:w-32 rounded-full overflow-hidden border-4 border-white shadow-md bg-gray-100 flex items-center justify-center">
              {/* Fallback avatar if no real photo */}
              <span className="text-4xl">🇮🇳</span>
            </div>
          </div>

          {/* Quote Block */}
          <div className="flex-1">
            <blockquote className="space-y-4">
              <p className="text-gray-700 leading-relaxed font-medium italic text-lg md:text-xl">
                "I come from a family where every job mattered. Not careers — jobs. The kind where you wake up before sunrise, commute two hours, and give your best just to bring home a decent salary.
              </p>
              <p className="text-gray-700 leading-relaxed text-sm md:text-base">
                I watched people around me — relatives, neighbours, friends — pay ₹500, ₹1,000, sometimes ₹5,000 to placement agents just to get shortlisted for a ₹12,000/month job. I've seen people take loans to pay for job portals. That felt deeply, fundamentally wrong to me.
              </p>
              <p className="text-gray-700 leading-relaxed text-sm md:text-base">
                Every existing portal in India either charges the candidate, charges the employer heavily, or buries real jobs under promoted garbage. The people who most need jobs — the delivery partner, the ITI graduate, the woman returning to work after years — are the ones who can least afford to pay for the privilege of finding one.
              </p>
              <p className="text-gray-700 leading-relaxed text-sm md:text-base font-semibold">
                So I built DesiJobs.in. No VC funding. No IPO plan. No premium tier. Just a simple promise: if you need a job in India, this place will always be free for you. Forever.
              </p>
              <p className="text-gray-700 leading-relaxed text-sm md:text-base">
                We're a small team. We need your help to keep it honest, up-to-date, and fraud-free. If you believe in this mission, volunteer with us."
              </p>
            </blockquote>

            <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-bold text-gray-900 font-display">Murali Krishna Y</p>
                <p className="text-sm text-gray-500">Founder, DesiJobs.in • Hyderabad</p>
              </div>

              <button 
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 font-semibold text-sm rounded-xl transition-colors border border-green-200 w-full sm:w-auto justify-center"
              >
                {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied Message!" : "Share this story"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
