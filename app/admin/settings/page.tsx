import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { updateAdminSettings } from "@/lib/actions/admin";
import { Settings, Lock, ArrowLeft } from "lucide-react";
import AdminSettingsForm from "./AdminSettingsForm";

export const metadata: Metadata = {
  title: "Admin System Settings | DesiJobs.in",
  description: "Global ads manager, Google AdSense slots, auto-suspension thresholds, and restricted hiring terms list configuration.",
};

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/admin/settings");
  }

  // Verify Admin authorization
  const { data: profile } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (!profile || profile.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  // Fetch current administrative settings
  const { data: dbSettings } = await supabase.from("admin_settings").select("*");
  const settingsList = dbSettings || [];

  // Build lookup map
  const settingsMap: Record<string, string> = {};
  settingsList.forEach((item) => {
    settingsMap[item.key] = item.value || "";
  });

  // Provide initial fallback values for zero-config installations
  const defaultSettings = {
    global_ads_enabled: settingsMap["global_ads_enabled"] || "false",
    adsense_publisher_id: settingsMap["adsense_publisher_id"] || "ca-pub-1234567890123456",
    adsense_search_feed_slot: settingsMap["adsense_search_feed_slot"] || "1234567890",
    adsense_sidebar_slot: settingsMap["adsense_sidebar_slot"] || "0987654321",
    auto_suspension_threshold: settingsMap["auto_suspension_threshold"] || "3",
    scam_keywords: settingsMap["scam_keywords"] || "processing fee, registration charge, security deposit, telegram link, whatsapp pay, deposit money, registration fee",
    house_ads_fallback: settingsMap["house_ads_fallback"] || "true",
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8 font-sans">
        <div className="container mx-auto px-4 max-w-4xl">
          
          {/* Back controls */}
          <div className="mb-6">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-bold hover:text-brand-600 transition-colors bg-white border border-gray-200/45 rounded-xl px-4 py-2 shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to operator console</span>
            </Link>
          </div>

          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-4 mb-6">
              <div className="p-2 bg-gray-800 text-white rounded-lg">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold font-display text-gray-900 tracking-tight flex items-center gap-2">
                  Global Configuration Settings
                </h1>
                <p className="text-xs text-gray-400 font-semibold mt-0.5">
                  Update advertisement codes and scam keyword algorithms globally.
                </p>
              </div>
            </div>

            <AdminSettingsForm initialSettings={defaultSettings} />

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
