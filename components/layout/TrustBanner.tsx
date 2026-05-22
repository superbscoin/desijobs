"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import Link from "next/link";

export default function TrustBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show banner if not dismissed in the current session
    const isDismissed = sessionStorage.getItem("trust_banner_dismissed");
    if (!isDismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("trust_banner_dismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <div className="bg-amber-100/80 border-b border-amber-200 text-amber-900 px-4 py-3 relative z-50">
      <div className="container mx-auto max-w-7xl flex items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-sm font-medium leading-tight">
            <strong className="font-bold">DesiJobs.in will NEVER ask you or any employer to pay money. Not ₹1. Not ever.</strong>{" "}
            If anyone claims to be from DesiJobs and asks for payment —{" "}
            <Link href="/contact" className="underline hover:text-amber-700 font-bold whitespace-nowrap">
              Report Fraud &rarr;
            </Link>
          </p>
        </div>
        <button 
          onClick={handleDismiss}
          className="p-1 hover:bg-amber-200/50 rounded-lg text-amber-700 transition-colors flex-shrink-0"
          aria-label="Dismiss banner"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
