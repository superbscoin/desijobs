"use client";
import React, { useState } from "react";
import { updateAdminSettings } from "@/lib/actions/admin";
import { useToast } from "@/components/ui/toaster";
import { useRouter } from "next/navigation";
import { Save, AlertCircle, Sparkles, Megaphone, ShieldCheck } from "lucide-react";

interface AdminSettingsFormProps {
  initialSettings: {
    global_ads_enabled: string;
    adsense_publisher_id: string;
    adsense_search_feed_slot: string;
    adsense_sidebar_slot: string;
    auto_suspension_threshold: string;
    scam_keywords: string;
    house_ads_fallback: string;
  };
}

export default function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  // Form States
  const [globalAds, setGlobalAds] = useState(initialSettings.global_ads_enabled === "true");
  const [publisherId, setPublisherId] = useState(initialSettings.adsense_publisher_id);
  const [feedSlot, setFeedSlot] = useState(initialSettings.adsense_search_feed_slot);
  const [sidebarSlot, setSidebarSlot] = useState(initialSettings.adsense_sidebar_slot);
  const [threshold, setThreshold] = useState(initialSettings.auto_suspension_threshold);
  const [keywords, setKeywords] = useState(initialSettings.scam_keywords);
  const [houseFallback, setHouseFallback] = useState(initialSettings.house_ads_fallback === "true");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await updateAdminSettings({
        global_ads_enabled: String(globalAds),
        adsense_publisher_id: publisherId.trim(),
        adsense_search_feed_slot: feedSlot.trim(),
        adsense_sidebar_slot: sidebarSlot.trim(),
        auto_suspension_threshold: String(threshold),
        scam_keywords: keywords.trim(),
        house_ads_fallback: String(houseFallback),
      });

      toast({
        title: "Settings Saved Globally! ⚙️🎉",
        description: "Ad scripts and scam keywords updated. Active listings updated immediately.",
        variant: "success",
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Failed to Save",
        description: err.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 font-sans">
      
      {/* SECTION 1: ADVERTISEMENTS */}
      <div className="space-y-5">
        <h3 className="text-sm font-extrabold text-gray-900 font-display flex items-center gap-2 border-b border-gray-50 pb-2 uppercase tracking-widest text-brand-600">
          <Megaphone className="h-4.5 w-4.5 text-brand-600" />
          <span>1. Ads spaces & monetization setups</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Toggle global ads */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Global Ads Integration
            </label>
            <select
              value={globalAds ? "on" : "off"}
              onChange={(e) => setGlobalAds(e.target.value === "on")}
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
            >
              <option value="off">Disabled (Hide all ads)</option>
              <option value="on">Enabled (Render Google Adsense / FAN slots)</option>
            </select>
          </div>

          {/* Toggle house ads */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              House Ads Fallback
            </label>
            <select
              value={houseFallback ? "on" : "off"}
              onChange={(e) => setHouseFallback(e.target.value === "on")}
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
            >
              <option value="on">Show house promotions (E.g. &quot;Post a free job ad&quot;) on AdBlock</option>
              <option value="off">Hide all fallbacks on AdBlock</option>
            </select>
          </div>

          {/* Publisher ID */}
          <div className="col-span-1 sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Google AdSense Publisher ID (ca-pub-xxx)
            </label>
            <input
              type="text"
              value={publisherId}
              onChange={(e) => setPublisherId(e.target.value)}
              placeholder="e.g. ca-pub-1234567890123456"
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
            />
          </div>

          {/* Feed ad slot */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Search feed Inline Ad Slot ID
            </label>
            <input
              type="text"
              value={feedSlot}
              onChange={(e) => setFeedSlot(e.target.value)}
              placeholder="e.g. 1234567890"
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
            />
          </div>

          {/* Sidebar ad slot */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Sidebar Desktop Ad Slot ID
            </label>
            <input
              type="text"
              value={sidebarSlot}
              onChange={(e) => setSidebarSlot(e.target.value)}
              placeholder="e.g. 0987654321"
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: SECURITY AND FRAUD */}
      <div className="space-y-5">
        <h3 className="text-sm font-extrabold text-gray-900 font-display flex items-center gap-2 border-b border-gray-50 pb-2 uppercase tracking-widest text-brand-600">
          <ShieldCheck className="h-4.5 w-4.5 text-brand-600" />
          <span>2. Fraud security controls</span>
        </h3>

        <div className="space-y-6">
          {/* Auto-suspension threshold */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Candidate Scam Report Threshold (Auto-Suspend Limit)
            </label>
            <select
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
            >
              <option value="1">1 Report (Auto-suspend instantly on first flag)</option>
              <option value="2">2 Reports (Auto-suspend after two candidate flags)</option>
              <option value="3">3 Reports (Recommended safety threshold)</option>
              <option value="5">5 Reports (High threshold)</option>
              <option value="10">10 Reports (Very lenient)</option>
            </select>
            <p className="text-[10px] text-gray-400 font-semibold mt-1.5 leading-relaxed">
              When a live job listing accumulates this number of verified user report alerts, the listing status is automatically changed to <strong>&quot;pending_review&quot;</strong> and hidden from index boards.
            </p>
          </div>

          {/* Scam keywords comma separated */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Restricted scam keywords (Comma separated list)
            </label>
            <textarea
              rows={4}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. processing fee, registration fee, deposit fee, security deposit, pay to work"
              className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 leading-relaxed"
            ></textarea>
            <p className="text-[10px] text-gray-400 font-semibold mt-1.5 leading-relaxed">
              DesiJobs automated audit scanner checks new ads against these terms. If any match is found, the job is put under review and hidden from feed boards.
            </p>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="border-t border-gray-50 pt-6 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3.5 px-6 rounded-2xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {submitting ? (
            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Apply Global Updates</span>
            </>
          )}
        </button>
      </div>

    </form>
  );
}
