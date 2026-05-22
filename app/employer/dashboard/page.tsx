import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AdBanner from "@/components/ads/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { Briefcase, Users, Eye, PlusCircle, AlertCircle, CheckCircle, Clock, FileText, Settings, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Recruiter Dashboard | Manage Job Postings – DesiJobs.in",
  description: "Employer control center. Track applications, view job listing metrics, manage pending reviews, and update hiring contact details.",
};

export default async function EmployerDashboardPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/employer/dashboard");
  }

  // Fetch employer user data & company record
  const [profileRes, companyRes] = await Promise.all([
    supabase.from("users").select("*").eq("id", session.user.id).single(),
    supabase.from("companies").select("*").eq("id", session.user.id).single(),
  ]);

  const profile = profileRes.data;
  const company = companyRes.data;

  if (!profile) {
    redirect("/onboarding");
  }

  if (profile.user_type !== "employer" && profile.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  // Fetch jobs posted by this employer
  const { data: jobs, error: jobsErr } = await supabase
    .from("jobs")
    .select(`
      *,
      cities (name),
      industries (name)
    `)
    .eq("employer_id", session.user.id)
    .order("created_at", { ascending: false });

  const postedJobs = jobs || [];

  // Calculate metrics
  const totalJobsCount = postedJobs.length;
  const activeJobsCount = postedJobs.filter((j) => j.status === "active").length;
  const pendingJobsCount = postedJobs.filter((j) => j.status === "pending_review").length;
  
  const totalViewsCount = postedJobs.reduce((sum, j) => sum + (j.view_count || 0), 0);
  const totalApplicationsCount = postedJobs.reduce((sum, j) => sum + (j.application_count || 0), 0);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
                  Recruiter Dashboard
                </h1>
                {company?.is_verified && (
                  <span className="bg-green-50 border border-green-150 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Verified Business
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 font-semibold mt-1">
                Manage hiring ads for <span className="text-gray-800">{company?.company_name}</span>
              </p>
            </div>

            <Link
              href="/post-job"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/10 transition-all"
            >
              <PlusCircle className="h-4.5 w-4.5" />
              <span>Post New Free Ad</span>
            </Link>
          </div>

          {/* Metrics summary widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active listings</span>
                <span className="text-2xl font-bold text-gray-800">{activeJobsCount}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">total Candidates</span>
                <span className="text-2xl font-bold text-gray-800">{totalApplicationsCount}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
                <Eye className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Ad Views</span>
                <span className="text-2xl font-bold text-gray-800">{totalViewsCount}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Audit Reviews</span>
                <span className="text-2xl font-bold text-gray-800">{pendingJobsCount}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: POSTED JOBS TABLE & CARDS */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* QUICK ACTIONS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Link href="/post-job" className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-brand-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <PlusCircle className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">Post New Job</span>
                  <span className="text-[10px] text-gray-400 mt-1">Hire verified talent</span>
                </Link>

                <Link href="/employer/offer-letter" className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">Offer Generator</span>
                  <span className="text-[10px] text-gray-400 mt-1">100% free PDF tool</span>
                </Link>

                <div className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-teal-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 mb-3 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">View Applicants</span>
                  <span className="text-[10px] text-gray-400 mt-1">Check resumes</span>
                </div>
              </div>

              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm">
                <h3 className="text-base font-bold font-display text-gray-900 mb-4 border-b border-gray-50 pb-3">
                  Your Posted Job Ads
                </h3>

                {postedJobs.length > 0 ? (
                  <div className="divide-y divide-gray-100 space-y-4">
                    {postedJobs.map((job) => (
                      <div key={job.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 first:pt-0 gap-4">
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                              {job.cities?.name} &bull; {job.job_type === "full_time" ? "Full Time" : "Part Time"}
                            </span>
                            
                            {/* Job Status badges */}
                            {job.status === "active" && (
                              <span className="bg-green-50 border border-green-150 text-green-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                <CheckCircle className="h-2.5 w-2.5" />
                                Live
                              </span>
                            )}
                            {job.status === "pending_review" && (
                              <span className="bg-amber-50 border border-amber-150 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse">
                                <Clock className="h-2.5 w-2.5" />
                                Under Audit
                              </span>
                            )}
                            {job.status === "suspended" && (
                              <span className="bg-red-50 border border-red-150 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                <AlertCircle className="h-2.5 w-2.5" />
                                Suspended
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-sm text-gray-900 leading-snug hover:text-brand-600 font-display">
                            <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                          </h4>

                          <div className="flex items-center gap-4 text-xs font-medium text-gray-400">
                            <span className="flex items-center gap-0.5">
                              <Eye className="h-3.5 w-3.5" />
                              {job.view_count || 0} views
                            </span>
                            <span className="flex items-center gap-0.5">
                              <Users className="h-3.5 w-3.5" />
                              {job.application_count || 0} applicants
                            </span>
                          </div>
                        </div>

                        {/* Control buttons */}
                        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 flex-wrap">
                          <Link
                            href={`/employer/applicants/${job.id}`}
                            className="flex-1 sm:flex-none text-center bg-brand-50 hover:bg-brand-100 border border-brand-200/60 text-brand-700 font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Users className="h-3.5 w-3.5" />
                            <span>View Applicants</span>
                          </Link>

                          {job.status === "active" && (
                            <Link
                              href={`/jobs/${job.slug}`}
                              className="flex-1 sm:flex-none text-center bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-xl text-xs inline-block transition-all"
                            >
                              View live ad
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="h-14 w-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
                      📢
                    </div>
                    <h4 className="font-bold text-gray-900 mb-1">No Jobs Posted Yet</h4>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5 leading-relaxed">
                      Post your first hiring listing now! Reach verified vernacular candidates in Delhi, Bangalore, Mumbai & more.
                    </p>
                    <Link
                      href="/post-job"
                      className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs inline-block shadow-sm transition-all"
                    >
                      Post Your First Ad
                    </Link>
                  </div>
                )}

              </div>

            </div>

            {/* COLUMN 2: SIDEBAR CONTROLS & SECURITY STATS */}
            <aside className="lg:col-span-3 space-y-6">
              
              {/* Profile Completeness / Details */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-5 space-y-4 shadow-sm">
                <h4 className="font-bold text-gray-800 font-display text-sm flex items-center gap-1.5">
                  <Settings className="h-4 w-4 text-brand-600" />
                  Hiring Profile
                </h4>
                <div className="space-y-3.5 text-xs text-gray-500 leading-relaxed font-semibold">
                  <div className="border-b border-gray-50 pb-2 flex justify-between">
                    <span className="text-gray-400 font-normal">Contact Person</span>
                    <span className="text-gray-800">{profile.full_name}</span>
                  </div>
                  <div className="border-b border-gray-50 pb-2 flex justify-between">
                    <span className="text-gray-400 font-normal">Registered Email</span>
                    <span className="text-gray-800 text-right truncate max-w-[150px]">{profile.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-normal">Verification Status</span>
                    <span className={`font-bold ${company?.is_verified ? "text-green-600" : "text-amber-500"}`}>
                      {company?.is_verified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Warnings / Tips */}
              <div className="bg-gradient-to-br from-brand-600 to-orange-500 rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 h-16 w-16 bg-white/5 rounded-full -mr-4 -mt-4"></div>
                <h4 className="font-bold font-display text-sm leading-snug">Verify Your Hiring Business Profile!</h4>
                <p className="text-xs text-brand-100 mt-2 leading-relaxed">
                  Employers with verified tags receive up to <strong>300% more application hits</strong>. Upload your GSTIN or business registration inside settings to unlock instant verification.
                </p>
              </div>

              <AdBanner placement="sidebar_desktop" />
            </aside>

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
