import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AdBanner from "@/components/ads/AdBanner";
import { createClient } from "@/lib/supabase/server";
import ApplicantsList from "./ApplicantsList";
import { ArrowLeft, Briefcase, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Candidate Applications – DesiJobs.in",
  description: "Review recruiter details and hire the best candidate roster from Delhi, Mumbai, Bangalore and more.",
};

interface PageProps {
  params: Promise<{
    jobId: string;
  }>;
}

export default async function JobApplicantsPage({ params }: PageProps) {
  const { jobId } = await params;
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect(`/login?redirectTo=/employer/applicants/${jobId}`);
  }

  // Fetch employer profile to verify type
  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (!profile) {
    redirect("/onboarding");
  }

  if (profile.user_type !== "employer" && profile.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  // Fetch job details and check ownership
  const { data: job, error: jobErr } = await supabase
    .from("jobs")
    .select("*, cities(name)")
    .eq("id", jobId)
    .single();

  if (jobErr || !job) {
    notFound();
  }

  // Restrict access unless user is owner or admin
  if (job.employer_id !== session.user.id && profile.user_type !== "admin") {
    redirect("/employer/dashboard");
  }

  // Fetch applicants with seeker profile details
  const { data: applicants, error: applicantsErr } = await supabase
    .from("applications")
    .select(`
      *,
      users (*)
    `)
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });

  const initialApplicants = applicants || [];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Back to Dashboard Link */}
          <div className="mb-6">
            <Link
              href="/employer/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-bold hover:text-brand-600 transition-colors bg-white border border-gray-200/40 rounded-xl px-4 py-2 shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Recruiter Dashboard</span>
            </Link>
          </div>

          {/* Job Overview Panel */}
          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest bg-brand-50 border border-brand-100 rounded-lg px-2 py-0.5">
                  {job.job_type === "full_time" ? "Full Time" : "Part Time"} Role
                </span>
                <span className="text-xs text-gray-400 font-semibold">
                  &bull; Posted in {job.cities?.name}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold font-display text-gray-900 tracking-tight">
                {job.title}
              </h1>
              <p className="text-xs text-gray-400 font-medium">
                Job ID: <span className="font-mono text-gray-500">{job.id}</span>
              </p>
            </div>

            <div className="flex items-center gap-6 text-xs font-semibold text-gray-500 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
              <div className="space-y-1">
                <span className="block text-gray-400 font-normal uppercase tracking-wider text-[9px]">Total Views</span>
                <span className="text-lg font-bold text-gray-800">{job.view_count || 0}</span>
              </div>
              <div className="space-y-1">
                <span className="block text-gray-400 font-normal uppercase tracking-wider text-[9px]">Applicants</span>
                <span className="text-lg font-bold text-gray-800">{job.application_count || 0}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Applicants List */}
            <div className="lg:col-span-9 space-y-6">
              <ApplicantsList jobTitle={job.title} initialApplicants={initialApplicants} />
            </div>

            {/* Right Column: Advertisement and Tips */}
            <aside className="lg:col-span-3 space-y-6">
              {/* Recruiter Quick Tips */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-gray-800 font-display text-sm flex items-center gap-1.5 border-b border-gray-50 pb-2">
                  💡 Recruiter Pro-Tips
                </h4>
                <ul className="space-y-3 text-xs text-gray-500 leading-relaxed font-medium">
                  <li className="flex gap-2">
                    <span className="text-brand-600">⚡</span>
                    <span><strong>Quick Response:</strong> Candidates expect recruiter follow-ups within 48 hours. Update status to Shortlisted to notify them!</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-600">📞</span>
                    <span><strong>Direct Connect:</strong> Click on candidate phone numbers to directly trigger calls or send WhatsApp templates.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-600">📊</span>
                    <span><strong>Export Roster:</strong> Click 'Export CSV' to download lists for offsite team spreadsheets or candidate Excel logs.</span>
                  </li>
                </ul>
              </div>

              {/* Sidebar Ad Placement */}
              <AdBanner placement="sidebar_desktop" />
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
