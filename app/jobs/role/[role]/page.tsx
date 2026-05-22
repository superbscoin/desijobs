import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import JobCard from "@/components/jobs/JobCard";
import AdBanner from "@/components/ads/AdBanner";
import { getJobs } from "@/lib/actions/jobs";
import { createClient } from "@/lib/supabase/server";
import { getRoleJobsMetadata } from "@/lib/data/seo-content";
import { HelpCircle } from "lucide-react";

interface RoleJobsPageProps {
  params: Promise<{
    role: string; // e.g. "telecaller-jobs"
  }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export async function generateMetadata({ params }: RoleJobsPageProps): Promise<Metadata> {
  const { role } = await params;
  
  // Extract role slug, e.g. "telecaller-jobs" -> "telecaller"
  const roleSlug = role.endsWith("-jobs") ? role.substring(0, role.length - 5) : role;
  const supabase = createClient();
  
  const { data: roleRecord } = await supabase
    .from("job_roles")
    .select("name")
    .eq("slug", roleSlug)
    .single();

  if (!roleRecord) {
    return { title: "Latest Job Vacancies in India – DesiJobs.in" };
  }

  const meta = getRoleJobsMetadata(roleRecord.name);
  return {
    title: meta.title,
    description: meta.description,
  };
}

export default async function RoleJobsPage({ params, searchParams }: RoleJobsPageProps) {
  const { role } = await params;
  const sParams = await searchParams;

  const roleSlug = role.endsWith("-jobs") ? role.substring(0, role.length - 5) : role;
  const supabase = createClient();

  // Load the specific job role
  const { data: roleRecord } = await supabase
    .from("job_roles")
    .select("*")
    .eq("slug", roleSlug)
    .single();

  if (!roleRecord) {
    notFound();
  }

  const meta = getRoleJobsMetadata(roleRecord.name);
  const page = sParams.page ? parseInt(sParams.page) : 1;
  const limit = 15;

  // Fetch jobs for this role
  const { data: jobs, count } = await getJobs({
    roleId: roleRecord.id,
    page,
    limit,
  });

  const totalPages = Math.ceil(count / limit);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumbs */}
          <div className="text-xs font-semibold text-gray-400 mb-4 flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-brand-600 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/jobs" className="hover:text-brand-600 transition-colors">Jobs</Link>
            <span>/</span>
            <span className="text-gray-600 font-bold">{roleRecord.name} Jobs</span>
          </div>

          {/* Dynamic Hero segment */}
          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 mb-8 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-brand-500/5 rounded-full -mr-8 -mt-8"></div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
              {meta.h1}
            </h1>
            <p className="text-sm md:text-base text-gray-500 mt-2 max-w-2xl leading-relaxed">
              {meta.intro}
            </p>
          </div>

          {/* Core Search Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* List column */}
            <div className="lg:col-span-8 space-y-4">
              <h2 className="text-lg font-bold font-display text-gray-900 mb-3">
                Latest {roleRecord.name} Openings in India
              </h2>

              {jobs.length > 0 ? (
                <div className="space-y-4">
                  {jobs.map((job, index) => {
                    const renders = [
                      <JobCard key={job.id} job={job} />,
                    ];

                    if ((index + 1) % 5 === 0) {
                      renders.push(
                        <div key={`ad-${index}`} className="my-2 select-none">
                          <AdBanner placement="search_feed" />
                        </div>
                      );
                    }

                    return renders;
                  })}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-200/60 pt-6">
                      {page > 1 ? (
                        <Link
                          href={`/jobs/${roleRecord.slug}-jobs?page=${page - 1}`}
                          className="px-4 py-2 bg-white border border-gray-200 hover:border-brand-300 hover:text-brand-600 text-sm font-semibold rounded-xl text-gray-700 transition-colors shadow-xs"
                        >
                          &larr; Previous Page
                        </Link>
                      ) : (
                        <span className="px-4 py-2 bg-gray-50 border border-gray-100 text-sm font-semibold rounded-xl text-gray-300 select-none">
                          &larr; Previous Page
                        </span>
                      )}

                      <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                        Page {page} of {totalPages}
                      </span>

                      {page < totalPages ? (
                        <Link
                          href={`/jobs/${roleRecord.slug}-jobs?page=${page + 1}`}
                          className="px-4 py-2 bg-white border border-gray-200 hover:border-brand-300 hover:text-brand-600 text-sm font-semibold rounded-xl text-gray-700 transition-colors shadow-xs"
                        >
                          Next Page &rarr;
                        </Link>
                      ) : (
                        <span className="px-4 py-2 bg-gray-50 border border-gray-100 text-sm font-semibold rounded-xl text-gray-300 select-none">
                          Next Page &rarr;
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white border border-gray-200/40 rounded-3xl p-10 text-center shadow-xs">
                  <div className="h-14 w-14 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4">
                    🔍
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">No active {roleRecord.name} jobs listed</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                    Recruiters can post and receive applications for {roleRecord.name} for free.
                  </p>
                  <Link
                    href="/post-job"
                    className="bg-brand-600 text-white px-4 py-2 text-xs font-bold rounded-xl hover:bg-brand-700 inline-block shadow-sm"
                  >
                    Post Job Now
                  </Link>
                </div>
              )}

              {/* FAQ Section */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 mt-8 shadow-xs">
                <h3 className="text-lg font-bold font-display text-gray-900 mb-4 flex items-center gap-1.5">
                  <HelpCircle className="h-5 w-5 text-brand-600" />
                  Frequently Asked Questions (FAQs)
                </h3>

                <div className="space-y-4">
                  <details className="group border-b border-gray-50 pb-3" open>
                    <summary className="font-bold text-sm text-gray-800 hover:text-brand-600 cursor-pointer flex justify-between items-center list-none">
                      <span>How do I search for {roleRecord.name} jobs locally?</span>
                      <span className="transition-transform group-open:rotate-180 font-normal text-gray-400">&darr;</span>
                    </summary>
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                      You can use our search bar to type {roleRecord.name} and filter by your specific city or locality. We cover over 200+ cities in India including Delhi NCR, Bangalore, Mumbai, Pune, Chennai and Hyderabad.
                    </p>
                  </details>
                </div>
              </div>
            </div>

            {/* Sidebar column */}
            <aside className="lg:col-span-4 space-y-6">
              <AdBanner placement="sidebar_desktop" />
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
