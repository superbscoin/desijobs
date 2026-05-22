import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import JobCard from "@/components/jobs/JobCard";
import AdBanner from "@/components/ads/AdBanner";
import { getJobs } from "@/lib/actions/jobs";
import { createClient } from "@/lib/supabase/server";
import { JobType } from "@/lib/supabase/types";
import { SALARY_BRACKETS, EXPERIENCE_OPTIONS, JOB_TYPE_LABELS } from "@/lib/data/salary-brackets";
import { Search, MapPin, Briefcase, IndianRupee, RotateCcw, Filter } from "lucide-react";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    city?: string;
    industry?: string;
    jobType?: string;
    experience?: string;
    salary?: string;
    remote?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q || "";
  const city = params.city || "";
  
  let title = "Search Jobs in India | Free Postings – DesiJobs.in";
  let description = "Find latest job openings in BPO, Sales, IT, Banking, Logistics & more across India. 100% free to apply. Filter by city, salary, and experience.";

  if (q) {
    title = `Latest ${q} Jobs – DesiJobs.in`;
  }
  
  return {
    title,
    description,
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const supabase = createClient();

  // Parse parameters from URL
  const query = params.q || "";
  const cityId = params.city ? parseInt(params.city) : undefined;
  const industryId = params.industry ? parseInt(params.industry) : undefined;
  const jobType = params.jobType as JobType || undefined;
  const experienceYears = params.experience !== undefined && params.experience !== "" ? parseInt(params.experience) : undefined;
  const salaryMin = params.salary ? parseInt(params.salary) : undefined;
  const isRemote = params.remote === "true" ? true : params.remote === "false" ? false : undefined;
  const page = params.page ? parseInt(params.page) : 1;

  // Load lookup data for filters in parallel
  const [citiesRes, industriesRes] = await Promise.all([
    supabase.from("cities").select("*").order("name"),
    supabase.from("industries").select("*").order("name"),
  ]);

  const cities = citiesRes.data || [];
  const industries = industriesRes.data || [];

  // Fetch jobs
  const limit = 10;
  const { data: jobs, count } = await getJobs({
    query,
    cityId,
    industryId,
    jobType,
    experienceYears,
    salaryMin,
    isRemote,
    page,
    limit,
  });

  const totalPages = Math.ceil(count / limit);

  // Active filter count (excluding query and page)
  let activeFilterCount = 0;
  if (cityId) activeFilterCount++;
  if (industryId) activeFilterCount++;
  if (jobType) activeFilterCount++;
  if (experienceYears !== undefined) activeFilterCount++;
  if (salaryMin) activeFilterCount++;
  if (isRemote !== undefined) activeFilterCount++;

  // Helper to build URL query strings for pagination
  const buildQueryString = (newPage: number) => {
    const qParams = new URLSearchParams();
    if (query) qParams.set("q", query);
    if (cityId) qParams.set("city", String(cityId));
    if (industryId) qParams.set("industry", String(industryId));
    if (jobType) qParams.set("jobType", jobType);
    if (experienceYears !== undefined) qParams.set("experience", String(experienceYears));
    if (salaryMin) qParams.set("salary", String(salaryMin));
    if (isRemote !== undefined) qParams.set("remote", String(isRemote));
    qParams.set("page", String(newPage));
    return `/jobs?${qParams.toString()}`;
  };

  // Find names of active filters for dynamic headings
  const selectedCityName = cities.find((c) => c.id === cityId)?.name;
  const selectedIndustryName = industries.find((i) => i.id === industryId)?.name;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Dynamic Search Heading */}
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
              {query ? `Search results for &quot;${query}&quot;` : ""}
              {!query && selectedCityName && selectedIndustryName ? `${selectedIndustryName} Jobs in ${selectedCityName}` : ""}
              {!query && selectedCityName && !selectedIndustryName ? `Jobs in ${selectedCityName}` : ""}
              {!query && !selectedCityName && selectedIndustryName ? `${selectedIndustryName} Jobs in India` : ""}
              {!query && !selectedCityName && !selectedIndustryName ? "Find Free Job Vacancies in India" : ""}
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1.5">
              Showing {jobs.length > 0 ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, count)} of {count} jobs
            </p>
          </div>

          {/* Main 2-Column Search Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: FILTER SIDEBAR (Progressive Enhancement - standard HTML GET Form) */}
            <aside className="lg:col-span-3 bg-white border border-gray-200/50 rounded-3xl p-6 lg:sticky lg:top-[85px] shadow-sm">
              <div className="flex items-center justify-between mb-5 border-b border-gray-50 pb-3">
                <span className="text-sm font-bold text-gray-900 flex items-center gap-1.5 font-display">
                  <Filter className="h-4 w-4 text-brand-600" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="h-5 w-5 bg-brand-50 text-brand-700 rounded-full flex items-center justify-center text-[10px] font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </span>
                
                {(activeFilterCount > 0 || query) && (
                  <Link
                    href="/jobs"
                    className="text-xs font-semibold text-gray-400 hover:text-brand-600 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset All
                  </Link>
                )}
              </div>

              <form action="/jobs" method="GET" className="space-y-5">
                {/* Maintain Text Query */}
                {query && <input type="hidden" name="q" value={query} />}

                {/* City Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="city-filter" className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    City / Location
                  </label>
                  <select
                    id="city-filter"
                    name="city"
                    defaultValue={cityId || ""}
                    className="block w-full text-sm px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 text-gray-700"
                  >
                    <option value="">All of India</option>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.state_code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Industry Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="industry-filter" className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    Industry / Sector
                  </label>
                  <select
                    id="industry-filter"
                    name="industry"
                    defaultValue={industryId || ""}
                    className="block w-full text-sm px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 text-gray-700"
                  >
                    <option value="">All Industries</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Job Type Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="type-filter" className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    Job Type
                  </label>
                  <select
                    id="type-filter"
                    name="jobType"
                    defaultValue={jobType || ""}
                    className="block w-full text-sm px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 text-gray-700"
                  >
                    <option value="">All Types</option>
                    {Object.entries(JOB_TYPE_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Max Experience Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="exp-filter" className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    Your Experience
                  </label>
                  <select
                    id="exp-filter"
                    name="experience"
                    defaultValue={experienceYears !== undefined ? String(experienceYears) : ""}
                    className="block w-full text-sm px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 text-gray-700"
                  >
                    <option value="">Any Experience</option>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Min Salary Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="sal-filter" className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                    Minimum Salary
                  </label>
                  <select
                    id="sal-filter"
                    name="salary"
                    defaultValue={salaryMin || ""}
                    className="block w-full text-sm px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 text-gray-700"
                  >
                    <option value="">Any Salary</option>
                    {SALARY_BRACKETS.map((opt) => (
                      <option key={opt.min} value={opt.min}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Remote Filter Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  <span className="text-sm font-semibold text-gray-700">Remote / WFH only</span>
                  <input
                    type="checkbox"
                    name="remote"
                    value="true"
                    defaultChecked={isRemote === true}
                    className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500 cursor-pointer"
                  />
                </div>

                {/* Action button */}
                <button
                  type="submit"
                  className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brand-700 transition-colors shadow-xs"
                >
                  Apply Filters
                </button>
              </form>

              {/* Sidebar Ad Placement */}
              <div className="mt-6 border-t border-gray-50 pt-5">
                <AdBanner placement="sidebar_desktop" />
              </div>
            </aside>

            {/* COLUMN 2: JOB CARDS & INLINE ADS */}
            <div className="lg:col-span-9 space-y-4">
              
              {/* Desktop / Mobile Search Input */}
              <form action="/jobs" method="GET" className="bg-white border border-gray-200/50 rounded-2xl p-2.5 flex items-center gap-2 shadow-xs">
                <Search className="h-5 w-5 text-gray-400 ml-2" />
                <input
                  type="text"
                  name="q"
                  defaultValue={query}
                  placeholder="Search job titles or keywords (e.g. Telecaller, Sales Executive, Driver)..."
                  className="w-full text-sm border-0 focus:outline-hidden placeholder-gray-400 text-gray-900 bg-transparent py-1.5"
                />
                {cityId && <input type="hidden" name="city" value={cityId} />}
                {industryId && <input type="hidden" name="industry" value={industryId} />}
                {jobType && <input type="hidden" name="jobType" value={jobType} />}
                <button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  Search
                </button>
              </form>

              {/* Listings Loop */}
              {jobs.length > 0 ? (
                <div className="space-y-4">
                  {jobs.map((job, index) => {
                    const renders = [
                      <JobCard key={job.id} job={job} />,
                    ];

                    // Inject inline feed AdBanner after every 5th card
                    if ((index + 1) % 5 === 0) {
                      renders.push(
                        <div key={`ad-${index}`} className="my-2 select-none">
                          <AdBanner placement="search_feed" />
                        </div>
                      );
                    }

                    return renders;
                  })}

                  {/* Pagination Section */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-200/60 pt-6">
                      {page > 1 ? (
                        <Link
                          href={buildQueryString(page - 1)}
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
                          href={buildQueryString(page + 1)}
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
                /* Empty state */
                <div className="bg-white border border-gray-200/40 rounded-3xl p-12 text-center shadow-xs">
                  <div className="h-16 w-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-xs">
                    🔍
                  </div>
                  <h3 className="text-xl font-bold font-display text-gray-900 mb-2">
                    No Jobs Found Matching Your Criteria
                  </h3>
                  <p className="text-sm text-gray-500 max-w-md mx-auto mb-6 leading-relaxed">
                    We couldn&apos;t find any active listings for your search. Try resetting some filters or broadening your search terms.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Link
                      href="/jobs"
                      className="bg-brand-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs hover:bg-brand-700 transition-all shadow-xs"
                    >
                      Clear All Filters
                    </Link>
                    <Link
                      href="/"
                      className="bg-gray-100 text-gray-700 hover:bg-gray-200 font-bold px-5 py-2.5 rounded-xl text-xs transition-all"
                    >
                      Back to Homepage
                    </Link>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
