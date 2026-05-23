import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import CompareApplicantsClient from "./CompareApplicantsClient";

export const metadata: Metadata = {
  title: "Compare Candidates Side-by-Side | DesiJobs.in",
  description: "Recruiter tool to compare job applicant details, working timelines, monthly salaries, and experience certificates side-by-side.",
};

interface PageProps {
  searchParams: Promise<{
    jobId?: string;
    ids?: string; // Comma separated list of application IDs to pre-select
  }>;
}

export default async function CompareApplicantsPage({ searchParams }: PageProps) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const sParams = await searchParams;
  const jobId = sParams.jobId;

  if (!session) {
    redirect(`/login?redirectTo=/employer/compare-applicants${jobId ? `?jobId=${jobId}` : ""}`);
  }

  // Fetch employer user data & check type
  const { data: profile } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (!profile) {
    redirect("/onboarding");
  }

  if (profile.user_type !== "employer" && profile.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  if (!jobId) {
    redirect("/employer/dashboard");
  }

  // Fetch job details and check ownership
  const { data: job, error: jobErr } = await supabase
    .from("jobs")
    .select("*, cities(name)")
    .eq("id", jobId)
    .single();

  if (jobErr || !job) {
    redirect("/employer/dashboard");
  }

  // Restrict access unless owner or admin
  if (job.employer_id !== session.user.id && profile.user_type !== "admin") {
    redirect("/employer/dashboard");
  }

  // Fetch applicants with full seeker profile and experience timelines
  const { data: applications, error: appsErr } = await supabase
    .from("applications")
    .select(`
      *,
      users (
        *,
        seeker_profiles (
          *,
          seeker_experience (
            *
          )
        )
      )
    `)
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });

  if (appsErr || !applications) {
    redirect(`/employer/applicants/${jobId}`);
  }

  const initialPreselected = sParams.ids ? sParams.ids.split(",") : [];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          <CompareApplicantsClient
            job={job}
            applications={applications}
            preselectedIds={initialPreselected}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
