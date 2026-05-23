import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import SavedJobsClient from "./SavedJobsClient";

export const metadata: Metadata = {
  title: "Saved Jobs & Comparison Matrix | DesiJobs.in",
  description: "View and compare your saved job ads side-by-side. Analyze salaries, locations, shift types, and remote settings to choose your perfect job.",
};

export default async function SavedJobsPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/seeker/saved-jobs");
  }

  // Fetch seeker profile to ensure they are onboarding completed
  const { data: profile } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (!profile) {
    redirect("/onboarding");
  }

  if (profile.user_type !== "seeker" && profile.user_type !== "admin") {
    redirect("/employer/dashboard");
  }

  // Fetch saved jobs joined with job data
  const { data: savedJobsData } = await supabase
    .from("saved_jobs")
    .select(`
      job_id,
      jobs (
        *,
        cities (name, slug),
        industries (name),
        companies (company_name, logo_url, is_verified)
      )
    `)
    .eq("seeker_id", session.user.id);

  // Extract and sanitize jobs list
  const rawJobs = (savedJobsData || [])
    .map((item: any) => item.jobs)
    .filter(Boolean);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          <SavedJobsClient initialJobs={rawJobs} userId={session.user.id} />
        </div>
      </main>
      <Footer />
    </>
  );
}
