import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostJobForm from "@/components/jobs/PostJobForm";
import { createClient } from "@/lib/supabase/server";
import { ShieldCheck, UserX } from "lucide-react";

export const metadata: Metadata = {
  title: "Post a Job Free | Find Local Staff Instantly – DesiJobs.in",
  description: "Recruit blue collar & grey collar staff. Post a free job vacancy ad. Reach thousands of local candidates in under 5 minutes. No paid package required.",
};

export default async function PostJobPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    // If not authenticated, redirect to register with dynamic return back URL
    redirect("/register?redirectTo=/post-job");
  }

  // Fetch the logged-in user profile status
  const { data: userProfile } = await supabase
    .from("users")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (!userProfile) {
    redirect("/onboarding");
  }

  // Security Lock: Only employers or admins can post job advertisements
  if (userProfile.user_type === "seeker") {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-surface py-16 flex items-center justify-center">
          <div className="max-w-md w-full bg-white border border-gray-200/50 rounded-3xl p-8 text-center shadow-md">
            <div className="h-16 w-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">
              ⚠️
            </div>
            <h2 className="text-xl font-bold font-display text-gray-900 mb-2">Recruiter Access Required</h2>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Your account is registered as a <strong>Job Seeker</strong> profile. Job Seekers are not permitted to publish recruitment advertisements. 
            </p>
            <div className="bg-red-50/50 text-red-800 text-xs rounded-2xl p-4 text-left flex gap-2 border border-red-100 mb-6">
              <UserX className="h-4 w-4 shrink-0 text-red-500" />
              <span>If you are a hiring manager or recruiter, please log out and register a new employer account, or contact support to convert your profile role.</span>
            </div>
            <a
              href="/seeker/dashboard"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs inline-block shadow-sm transition-all text-center"
            >
              Go to Candidate Dashboard
            </a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Load lookup lists for selector dropdowns in parallel
  const [citiesRes, industriesRes, rolesRes] = await Promise.all([
    supabase.from("cities").select("*").order("name"),
    supabase.from("industries").select("*").order("name"),
    supabase.from("job_roles").select("*").order("name"),
  ]);

  const cities = citiesRes.data || [];
  const industries = industriesRes.data || [];
  const roles = rolesRes.data || [];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Headline details */}
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-4xl font-extrabold font-display text-gray-900 tracking-tight leading-tight">
              Post a Job Vacancy for <span className="text-brand-600">FREE</span>
            </h1>
            <p className="text-sm md:text-base text-gray-500 mt-2 max-w-xl mx-auto font-medium">
              List your opening in 3 minutes and reach verified candidates. No subscriptions or hidden fees.
            </p>
          </div>

          {/* Wizard Mount */}
          <PostJobForm
            cities={cities}
            industries={industries}
            jobRoles={roles}
            employerEmail={session.user.email || ""}
            employerPhone={userProfile.phone || ""}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
