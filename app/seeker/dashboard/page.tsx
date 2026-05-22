import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AdBanner from "@/components/ads/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { 
  User, Briefcase, FileText, CheckCircle2, 
  Clock, Eye, ChevronRight, MapPin, 
  TrendingUp, Award, Phone, ShieldCheck 
} from "lucide-react";

export const metadata: Metadata = {
  title: "Candidate Seeker Dashboard | DesiJobs.in",
  description: "View submitted job applications, track recruiters viewed status, upgrade resume settings, and view dynamic local job recommendations.",
};

export default async function SeekerDashboardPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/seeker/dashboard");
  }

  // Fetch seeker profile & user core record
  const [userRes, seekerRes] = await Promise.all([
    supabase.from("users").select("*, cities(name)").eq("id", session.user.id).single(),
    supabase.from("seeker_profiles").select("*").eq("id", session.user.id).single(),
  ]);

  const user = userRes.data;
  const seeker = seekerRes.data;

  if (!user) {
    redirect("/onboarding");
  }

  if (user.user_type !== "seeker" && user.user_type !== "admin") {
    redirect("/employer/dashboard");
  }

  // Fetch seeker applications
  const { data: applications, error: appsErr } = await supabase
    .from("applications")
    .select(`
      *,
      jobs (
        id,
        title,
        job_type,
        slug,
        contact_phone,
        contact_whatsapp,
        show_contact,
        cities (name),
        companies (company_name, logo_url, is_verified)
      )
    `)
    .eq("seeker_id", session.user.id)
    .order("created_at", { ascending: false });

  const seekerApps = applications || [];

  // Metrics
  const totalAppsCount = seekerApps.length;
  const viewedAppsCount = seekerApps.filter((a) => a.status === "viewed").length;
  const shortlistedAppsCount = seekerApps.filter((a) => a.status === "shortlisted").length;
  const selectedAppsCount = seekerApps.filter((a) => a.status === "selected").length;

  // Fetch recommended jobs based on seeker's preferred city or default latest active
  let recommendedQuery = supabase
    .from("jobs")
    .select(`
      *,
      cities (name),
      companies (company_name, logo_url, is_verified)
    `)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(3);

  if (user.city_id) {
    recommendedQuery = recommendedQuery.eq("city_id", user.city_id);
  }

  const { data: recommendedJobs } = await recommendedQuery;

  const statusLabels: Record<string, string> = {
    applied: "Application Received",
    viewed: "Profile Opened by Recruiter",
    shortlisted: "Shortlisted for Interview",
    interview_scheduled: "Interview Confirmed",
    selected: "Congratulations! Hired",
    rejected: "Not Selected",
    withdrawn: "Withdrawn",
  };

  const statusColors: Record<string, string> = {
    applied: "bg-blue-50 text-blue-700 border-blue-100",
    viewed: "bg-amber-50 text-amber-700 border-amber-100",
    shortlisted: "bg-purple-50 text-purple-700 border-purple-100",
    interview_scheduled: "bg-indigo-50 text-indigo-700 border-indigo-100",
    selected: "bg-green-50 text-green-700 border-green-100",
    rejected: "bg-red-50 text-red-700 border-red-100",
    withdrawn: "bg-gray-50 text-gray-400 border-gray-100",
  };

  // Completion Score Color
  const score = seeker?.profile_completion_score || 0;
  const scoreColor = score >= 80 ? "text-green-600" : score >= 50 ? "text-amber-500" : "text-red-500";

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* Header row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
                Namaste, {user.full_name}! 👋
              </h1>
              <p className="text-sm text-gray-500 font-semibold mt-1">
                Track your active job applications and keep your bio up to date.
              </p>
            </div>

            <Link
              href="/jobs"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/10 transition-all w-full sm:w-auto justify-center"
            >
              <Briefcase className="h-4.5 w-4.5" />
              <span>Search Free Job Listings</span>
            </Link>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white border border-gray-200/50 rounded-2xl p-4 shadow-xs">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Applied</span>
              <span className="text-2xl font-black text-gray-800 mt-1 block">{totalAppsCount}</span>
            </div>
            <div className="bg-white border border-gray-200/50 rounded-2xl p-4 shadow-xs">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Recruiters Opened</span>
              <span className="text-2xl font-black text-amber-600 mt-1 block">{viewedAppsCount}</span>
            </div>
            <div className="bg-white border border-gray-200/50 rounded-2xl p-4 shadow-xs">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Shortlisted</span>
              <span className="text-2xl font-black text-purple-600 mt-1 block">{shortlistedAppsCount}</span>
            </div>
            <div className="bg-white border border-gray-200/50 rounded-2xl p-4 shadow-xs">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Job Offers / Selected</span>
              <span className="text-2xl font-black text-green-600 mt-1 block">{selectedAppsCount}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: APPLICATIONS LIST */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* QUICK ACTIONS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Link href="/jobs" className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-brand-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">Find Jobs</span>
                  <span className="text-[10px] text-gray-400 mt-1">Search 10,000+ local jobs</span>
                </Link>

                <Link href="/seeker/saved-jobs" className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-amber-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <Award className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">Saved Jobs</span>
                  <span className="text-[10px] text-gray-400 mt-1">View your bookmarked ads</span>
                </Link>

                <Link href="/seeker/settings/alerts" className="bg-white border border-gray-200/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer">
                  <div className="h-10 w-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Clock className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold text-gray-900">Job Alerts</span>
                  <span className="text-[10px] text-gray-400 mt-1">Manage daily email matches</span>
                </Link>
              </div>
              
              {/* Application Tracking Card */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm">
                <h3 className="text-base font-bold font-display text-gray-900 mb-4 border-b border-gray-50 pb-3 flex items-center gap-2">
                  <span>Your Applications</span>
                  <span className="bg-brand-50 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-brand-100">
                    {seekerApps.length} Total
                  </span>
                </h3>

                {seekerApps.length > 0 ? (
                  <div className="divide-y divide-gray-100 space-y-5">
                    {seekerApps.map((app) => {
                      const job = app.jobs;
                      const company = job?.companies;
                      return (
                        <div key={app.id} className="pt-5 first:pt-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          
                          {/* Company / Job metadata */}
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                {company?.company_name}
                              </span>
                              {company?.is_verified && (
                                <span className="bg-green-50 border border-green-150 text-green-700 text-[8px] font-bold px-1.5 py-0.2 rounded-full">
                                  Verified Recruiter
                                </span>
                              )}
                            </div>

                            <h4 className="font-bold text-base text-gray-900 leading-snug hover:text-brand-600 font-display">
                              {job ? (
                                <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                              ) : (
                                "Deleted Position"
                              )}
                            </h4>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-gray-400">
                              <span className="flex items-center gap-0.5">
                                <MapPin className="h-3.5 w-3.5" />
                                {job?.cities?.name || "Remote"}
                              </span>
                              <span>&bull;</span>
                              <span>Applied on {new Date(app.created_at).toLocaleDateString("en-IN")}</span>
                            </div>

                            {/* Contact access details if selected or shortlisted */}
                            {(app.status === "shortlisted" || app.status === "selected" || app.status === "interview_scheduled") && job?.show_contact && (
                              <div className="mt-3 bg-brand-50/50 border border-brand-100/50 rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                <div>
                                  <p className="text-[10px] font-bold text-brand-700 uppercase tracking-wider">Recruiter Unlocked! 📞</p>
                                  <p className="text-xs text-gray-500 font-medium">You can call this company directly to confirm interview details.</p>
                                </div>
                                <div className="flex gap-2">
                                  {job.contact_phone && (
                                    <a
                                      href={`tel:${job.contact_phone}`}
                                      className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] flex items-center gap-1"
                                    >
                                      <Phone className="h-3 w-3" />
                                      <span>Call</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Status Badge */}
                          <div className="shrink-0">
                            <span className={`px-3 py-1 rounded-xl text-[11px] font-bold border ${statusColors[app.status]}`}>
                              {statusLabels[app.status]}
                            </span>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="h-14 w-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
                      💼
                    </div>
                    <h4 className="font-bold text-gray-900 mb-1">No Applications Made</h4>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6 leading-relaxed">
                      You haven&apos;t applied to any jobs yet. Browse thousands of free verified vacancies across India.
                    </p>
                    <Link
                      href="/jobs"
                      className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs inline-block shadow-sm transition-all"
                    >
                      Browse Vacancies Now
                    </Link>
                  </div>
                )}
              </div>

              {/* Recommended Jobs */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm">
                <h3 className="text-base font-bold font-display text-gray-900 mb-4 border-b border-gray-50 pb-3">
                  Recommended Jobs for You
                </h3>

                {recommendedJobs && recommendedJobs.length > 0 ? (
                  <div className="space-y-4">
                    {recommendedJobs.map((job) => (
                      <Link 
                        href={`/jobs/${job.slug}`}
                        key={job.id} 
                        className="group flex justify-between items-center p-4 border border-gray-100 rounded-2xl hover:border-brand-200 hover:bg-brand-50/10 transition-all cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{job.companies?.company_name}</span>
                            {job.companies?.is_verified && (
                              <span className="bg-green-50 border border-green-150 text-green-700 text-[8px] font-bold px-1 rounded-full">✓</span>
                            )}
                          </div>
                          <h4 className="font-bold text-sm text-gray-900 group-hover:text-brand-600 transition-colors leading-snug font-display">
                            {job.title}
                          </h4>
                          <p className="text-xs text-gray-400 font-medium">
                            {job.cities?.name} &bull; {job.job_type === "full_time" ? "Full Time" : "Part Time"}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 font-medium py-2">
                    Check back soon! We are curating new matches for your preferred criteria.
                  </p>
                )}
              </div>

            </div>

            {/* COLUMN 2: SIDEBAR CONTROLS */}
            <aside className="lg:col-span-3 space-y-6">
              
              {/* Profile Card & Completeness Gauge */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-5 space-y-5 shadow-sm">
                <div className="text-center pb-4 border-b border-gray-50">
                  <div className="h-16 w-16 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center font-bold text-lg font-display mx-auto mb-3 shadow-xs border border-brand-100/30">
                    {user.full_name?.substring(0, 2).toUpperCase() || "ME"}
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-900 leading-snug font-display">{user.full_name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">
                    {user.cities?.name || "Location Pending"}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-700">Profile Progress</span>
                    <span className={scoreColor}>{score}%</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-600 rounded-full transition-all duration-500" 
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                    A fully completed resume raises recruiter views by up to <strong>4x</strong>!
                  </p>
                </div>

                <Link
                  href="/seeker/profile"
                  className="w-full bg-brand-50 hover:bg-brand-100 border border-brand-200/40 text-brand-700 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <User className="h-4 w-4" />
                  <span>Update Resume Bio</span>
                </Link>
              </div>

              {/* Safety banner */}
              <div className="bg-emerald-500 text-white rounded-3xl p-5 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 h-16 w-16 bg-white/5 rounded-full -mr-4 -mt-4"></div>
                <h4 className="font-bold font-display text-sm leading-snug flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-100" />
                  DesiJobs Scam Guard
                </h4>
                <p className="text-[11px] text-emerald-100 mt-2 leading-relaxed">
                  DesiJobs.in is 100% Free. **Never pay any security fees, laptop charges, or document charges to any recruiter.** If any employer asks you for money, report them instantly from the job page.
                </p>
              </div>

              {/* House/Sidebar Ad banner */}
              <AdBanner placement="sidebar_desktop" />

            </aside>

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
