import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AdBanner from "@/components/ads/AdBanner";
import JobActions from "./JobActions";
import { getJobBySlug, incrementJobViews } from "@/lib/actions/jobs";
import { createClient } from "@/lib/supabase/server";
import { MapPin, Briefcase, IndianRupee, Calendar, Users, Eye, ArrowLeft, ShieldAlert, Award, Clock } from "lucide-react";
import { getJobPostingSchema, getBreadcrumbSchema } from "@/lib/data/seo-content";
import SalaryTruthModule from "@/components/jobs/SalaryTruthModule";

interface JobDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    return {
      title: "Job Not Found | DesiJobs.in",
    };
  }

  const title = `${job.title} Job in ${job.cities?.name} at ${job.companies?.company_name} – DesiJobs.in`;
  const description = `Apply to ${job.title} job in ${job.cities?.name} at ${job.companies?.company_name} on DesiJobs.in. Required Experience: ${job.experience_min} years. Education: ${job.education_required || "Open"}. Post/Apply free.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://desijobs.in/jobs/${job.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `https://desijobs.in/jobs/${job.slug}`,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  // Non-blocking view tracker increment on load
  incrementJobViews(job.id).catch((err) =>
    console.error("View increment error:", err.message)
  );

  // Check auth session for details reveal
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const userSession = !!session;
  const seekerId = session?.user?.id || null;

  // Format INR salary helper
  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return "Salary Undisclosed";
    if (min && !max) return `₹${min.toLocaleString("en-IN")}+ / month`;
    if (!min && max) return `Up to ₹${max.toLocaleString("en-IN")} / month`;
    return `₹${min?.toLocaleString("en-IN")} – ₹${max?.toLocaleString("en-IN")} / month`;
  };

  // Format experience helper
  const formatExperience = (min: number, max: number | null) => {
    if (min === 0 && (!max || max === 0)) return "Freshers Welcome (0 years)";
    if (min === 0 && max) return `Fresher to ${max} years`;
    if (min && !max) return `${min}+ years required`;
    return `${min} – ${max} years required`;
  };

  // Format dates helper
  const timeAgo = (dateStr: string) => {
    const createdDate = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return "Today";
    if (diffDays === 2) return "1 day ago";
    return `${diffDays - 1} days ago`;
  };

  // Profile icon dynamic selection
  const companyInitial = job.companies?.company_name?.charAt(0).toUpperCase() || job.title.charAt(0).toUpperCase();
  const colors = [
    "bg-red-50 text-red-600 border-red-100",
    "bg-orange-50 text-orange-600 border-orange-100",
    "bg-amber-50 text-amber-600 border-amber-100",
    "bg-green-50 text-green-600 border-green-100",
    "bg-teal-50 text-teal-600 border-teal-100",
    "bg-blue-50 text-blue-600 border-blue-100",
    "bg-indigo-50 text-indigo-600 border-indigo-100",
    "bg-purple-50 text-purple-600 border-purple-100",
  ];
  const charCodeSum = companyInitial.charCodeAt(0) || 0;
  const colorClass = colors[charCodeSum % colors.length];

  // Structured data schemas for Google Search & Google Jobs
  const jobPostingSchema = getJobPostingSchema(job);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "https://desijobs.in" },
    { name: "Jobs", url: "https://desijobs.in/jobs" },
    { name: job.cities?.name ?? "India", url: `https://desijobs.in/jobs/in-${job.cities?.slug}` },
    { name: job.title, url: `https://desijobs.in/jobs/${job.slug}` },
  ]);

  return (
    <>
      <Navbar />

      {/* JobPosting JSON-LD — required for Google Jobs carousel eligibility */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }}
      />

      {/* BreadcrumbList JSON-LD — improves search result appearance */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="flex-1 bg-surface py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Back button */}
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-brand-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Job Search
          </Link>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* COLUMN 1: LEFT PANEL - JOB DETAILS */}
            <article className="lg:col-span-8 space-y-6">
              
              {/* Profile Card Header */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 shadow-xs">
                <div className="flex gap-5 items-start flex-col sm:flex-row">
                  {/* Company Logo wrapper with CSS Low Bandwidth compatibility */}
                  <div className="h-16 w-16 rounded-2xl border border-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0 bg-white shadow-xs">
                    {job.companies?.logo_url ? (
                      <>
                        <img
                          src={job.companies.logo_url}
                          alt={job.companies.company_name}
                          className="company-logo-image h-full w-full object-cover"
                        />
                        <div className={`hidden company-logo-fallback absolute inset-0 items-center justify-center font-bold text-lg rounded-2xl ${colorClass}`}>
                          {companyInitial}
                        </div>
                      </>
                    ) : (
                      <div className={`h-full w-full flex items-center justify-center font-bold text-lg rounded-2xl ${colorClass}`}>
                        {companyInitial}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-gray-500">
                        {job.companies?.company_name}
                      </span>
                      {job.companies?.is_verified && (
                        <span className="bg-green-50 border border-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          Verified Employer
                        </span>
                      )}
                      {job.is_urgent && (
                        <span className="bg-red-50 border border-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                          Urgent opening
                        </span>
                      )}
                    </div>

                    <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight leading-tight">
                      {job.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-1.5 text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        {job.locality ? `${job.locality}, ` : ""}
                        {job.cities?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4 text-gray-400" />
                        {formatExperience(job.experience_min, job.experience_max)}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-gray-700">
                        <IndianRupee className="h-4 w-4 text-gray-400" />
                        {formatSalary(job.salary_min, job.salary_max)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sub headers details list */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-gray-100 mt-6 pt-6 text-center">
                  <div className="p-3 bg-gray-50/50 rounded-2xl">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Openings
                    </span>
                    <span className="text-base font-bold text-gray-800 flex items-center justify-center gap-1 mt-0.5">
                      <Users className="h-4 w-4 text-gray-500" />
                      {job.openings} vacancies
                    </span>
                  </div>

                  <div className="p-3 bg-gray-50/50 rounded-2xl">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Job Type
                    </span>
                    <span className="text-base font-bold text-gray-800 flex items-center justify-center gap-1 mt-0.5">
                      <Award className="h-4 w-4 text-gray-500" />
                      {job.job_type === "full_time" ? "Full Time" : job.job_type === "work_from_home" ? "WFH" : "Part Time"}
                    </span>
                  </div>

                  <div className="p-3 bg-gray-50/50 rounded-2xl">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Posted Time
                    </span>
                    <span className="text-base font-bold text-gray-800 flex items-center justify-center gap-1 mt-0.5">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      {timeAgo(job.created_at)}
                    </span>
                  </div>

                  <div className="p-3 bg-gray-50/50 rounded-2xl">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Views Registered
                    </span>
                    <span className="text-base font-bold text-gray-800 flex items-center justify-center gap-1 mt-0.5">
                      <Eye className="h-4 w-4 text-gray-500" />
                      {job.view_count + 1} views
                    </span>
                  </div>
                </div>
              </div>

              {/* CRITICAL SAFETY BANNER WRAPPER */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-brand-200 rounded-3xl p-5 md:p-6 shadow-sm flex items-start gap-4">
                <ShieldAlert className="h-8 w-8 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-brand-900 text-sm md:text-base font-display">
                    WARNING: DESIJOBS IS 100% FREE! NEVER PAY ANY RECRUITER
                  </h4>
                  <p className="text-xs md:text-sm text-brand-800 mt-1 leading-relaxed">
                    If this employer asks you to pay money as a <strong>registration fee, laptop charge, interview fee, training fee or WhatsApp security deposit</strong>, it is a scam. True employers never ask candidates for cash. Report this employer immediately using the options below.
                  </p>
                </div>
              </div>

              {/* Job Description details */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 space-y-6 shadow-xs">
                <div>
                  <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 mb-3">
                    Job Description
                  </h3>
                  <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                    {job.description}
                  </p>
                </div>

                {job.requirements && (
                  <div>
                    <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 mb-3">
                      Candidate Requirements
                    </h3>
                    <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                      {job.requirements}
                    </p>
                  </div>
                )}

                {job.benefits && (
                  <div>
                    <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 mb-3">
                      Benefits & Perks
                    </h3>
                    <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                      {job.benefits}
                    </p>
                  </div>
                )}

                {/* Additional criteria checklist */}
                <div className="border-t border-gray-50 pt-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">
                    Additional Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-gray-600">
                    <div className="flex justify-between border-b border-gray-50 pb-2.5">
                      <span className="text-gray-400 font-normal">Education Required</span>
                      <span>{job.education_required || "Any Graduate / 12th Pass"}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2.5">
                      <span className="text-gray-400 font-normal">Gender Preference</span>
                      <span className="capitalize">{job.gender_preference === "any" ? "Any Gender" : job.gender_preference}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2.5">
                      <span className="text-gray-400 font-normal">Shift Preference</span>
                      <span className="capitalize flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        {job.shift_type === "any" ? "Any Shift" : `${job.shift_type} Shift`}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2.5">
                      <span className="text-gray-400 font-normal">Languages required</span>
                      <span>{job.languages_required.join(", ") || "English / Hindi"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SALARY TRUTH INDEX MODULE */}
              <React.Suspense fallback={<div className="h-32 bg-gray-50 animate-pulse rounded-3xl" />}>
                <SalaryTruthModule 
                  jobRole={job.title} 
                  city={job.cities?.name || ""} 
                  offeredMaxSalary={job.salary_max} 
                />
              </React.Suspense>

              {/* Feed ad slot at the bottom */}
              <AdBanner placement="search_feed" />
            </article>

            {/* COLUMN 2: RIGHT SIDEBAR - RECRUITER CONTACTS & ADS */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-[85px]">
              
              {/* Job Actions client component (triggers views, handles reports, displays phone details) */}
              <JobActions
                job={job}
                userSession={userSession}
                seekerId={seekerId}
              />

              {/* Company Info Panel */}
              <div className="bg-white border border-gray-200/50 shadow-sm rounded-3xl p-6 space-y-4">
                <h3 className="font-bold text-gray-900 font-display text-sm">
                  About the Employer Company
                </h3>
                <div className="space-y-3 text-xs leading-relaxed text-gray-500 font-medium">
                  <div className="font-bold text-sm text-gray-800 font-display">
                    {job.companies?.company_name}
                  </div>
                  {job.companies?.description && (
                    <p className="line-clamp-4 font-normal text-gray-500">
                      {job.companies.description}
                    </p>
                  )}
                  {job.companies?.website && (
                    <div className="pt-2">
                      <a
                        href={job.companies.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 hover:text-brand-700 font-bold block"
                      >
                        Visit Company Website &rarr;
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar Ad Slot */}
              <AdBanner placement="sidebar_desktop" />
            </aside>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
