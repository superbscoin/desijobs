"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Zap, Megaphone, UserCheck, PlusCircle } from "lucide-react";

interface AdBannerProps {
  placement: "search_feed" | "sidebar_desktop" | "dashboard_bottom";
}

export default function AdBanner({ placement }: AdBannerProps) {
  const supabase = createClient();

  const [adsEnabled, setAdsEnabled] = useState(false);
  const [googleAdId, setGoogleAdId] = useState("");
  const [fbPlacementId, setFbPlacementId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdSettings = async () => {
      try {
        const { data: settings } = await supabase
          .from("admin_settings")
          .select("key, value");

        if (settings) {
          const enabled = settings.find((s) => s.key === "ads_enabled")?.value === "true";
          const pubId = settings.find((s) => s.key === "google_adsense_id")?.value || "";
          const placementId = settings.find((s) => s.key === "facebook_placement_id")?.value || "";

          setAdsEnabled(enabled);
          setGoogleAdId(pubId);
          setFbPlacementId(placementId);
        }
      } catch (err) {
        console.error("Failed to load ad configurations", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdSettings();
  }, [supabase]);

  // Google AdSense loading helper
  useEffect(() => {
    if (adsEnabled && googleAdId && !googleAdId.includes("your_default")) {
      try {
        // @ts-ignore
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        // Safe fail if blocked
      }
    }
  }, [adsEnabled, googleAdId]);

  if (loading) {
    return (
      <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl animate-pulse h-28 flex items-center justify-center text-xs text-gray-400">
        Loading advertisement slot...
      </div>
    );
  }

  // If Ads are globally turned off or disabled, show gorgeous converting house ads!
  if (!adsEnabled || !googleAdId || googleAdId.includes("your_default")) {
    if (placement === "search_feed") {
      return (
        <div className="w-full bg-gradient-to-r from-brand-600 to-orange-500 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4 border border-brand-500 shadow-md">
          <div className="flex gap-4 items-center">
            <div className="h-12 w-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl flex-shrink-0">
              🚀
            </div>
            <div>
              <h4 className="font-bold text-lg font-display tracking-tight">
                Hire the Best Vernacular Talent for FREE!
              </h4>
              <p className="text-xs text-brand-100 mt-1 max-w-xl leading-relaxed">
                Need Telecallers, Customer Care Executives, Delivery Partners or Sales staff? Post a completely free job ad on DesiJobs.in today. Reach 10,000+ local candidates.
              </p>
            </div>
          </div>
          <Link
            href="/post-job"
            className="bg-white text-brand-700 hover:bg-brand-50 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 whitespace-nowrap shadow-sm group transition-all"
          >
            <PlusCircle className="h-4 w-4 text-brand-600 transition-transform group-hover:scale-105" />
            Post Your Job Ad
          </Link>
        </div>
      );
    }

    if (placement === "sidebar_desktop") {
      return (
        <div className="bg-surface border border-brand-100 rounded-2xl p-5 text-gray-800 flex flex-col gap-4 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 h-16 w-16 bg-brand-500/5 rounded-full -mr-4 -mt-4"></div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-brand-50 text-brand-600">
              <UserCheck className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-display">
              DesiJobs Guide
            </span>
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900 leading-snug font-display">
              Unlock 3x More Responses from Recruiters!
            </h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Candidates who upload a verified PDF resume get prioritized. Update your profile skills and education to unlock your match index today.
            </p>
          </div>
          <Link
            href="/profile"
            className="w-full bg-brand-600 text-white text-center hover:bg-brand-700 font-semibold py-2 rounded-xl text-xs shadow-sm shadow-brand-500/10 block transition-all"
          >
            Complete Seeker Profile
          </Link>
        </div>
      );
    }

    // Default dashboard bottom fallback
    return (
      <div className="w-full bg-brand-50/50 border border-brand-100 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Megaphone className="h-5 w-5 text-brand-600 flex-shrink-0 animate-bounce" />
          <span className="text-xs font-medium text-brand-900">
            <strong>Warning</strong>: DesiJobs.in is 100% free forever. If anyone asks you to pay money to attend an interview or get a job, report them immediately.
          </span>
        </div>
        <Link href="/contact" className="text-xs font-bold text-brand-700 hover:text-brand-800 whitespace-nowrap">
          Report Fraud
        </Link>
      </div>
    );
  }

  // Google Ad slots based on placements
  return (
    <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-2 px-4 flex items-center justify-center overflow-hidden">
      {fbPlacementId ? (
        // Render Facebook ad div
        <div className="flex flex-col items-center">
          <span className="text-[9px] uppercase tracking-wider text-gray-300 font-bold mb-1 block">
            Sponsored Ad
          </span>
          <div
            className="fb-ad"
            data-placementid={fbPlacementId}
            data-format={placement === "sidebar_desktop" ? "300x250" : "desktop-banner"}
          ></div>
        </div>
      ) : (
        // Render Google AdSense block
        <div className="flex flex-col items-center w-full">
          <span className="text-[9px] uppercase tracking-wider text-gray-300 font-bold mb-1 block">
            Advertisement
          </span>
          <ins
            className="adsbygoogle"
            style={{ display: "block", textAlign: "center" }}
            data-ad-client={googleAdId}
            data-ad-slot={
              placement === "sidebar_desktop"
                ? "sidebar-slot-id"
                : placement === "dashboard_bottom"
                ? "bottom-slot-id"
                : "feed-slot-id"
            }
            data-ad-format="auto"
            data-full-width-responsive="true"
          ></ins>
        </div>
      )}
    </div>
  );
}
