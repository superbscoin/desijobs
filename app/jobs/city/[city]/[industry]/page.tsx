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
import { getCityIndustryMetadata, getCityIndustryFaqs, getFaqSchema, getBreadcrumbSchema, INDUSTRY_DATA } from "@/lib/data/seo-content";
import { HelpCircle } from "lucide-react";

interface CityIndustryJobsPageProps {
  params: Promise<{
    city: string; // e.g. "in-mumbai"
    industry: string; // e.g. "bpo"
  }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export async function generateMetadata({ params }: CityIndustryJobsPageProps): Promise<Metadata> {
  const { city, industry } = await params;
  
  const citySlug = city.startsWith("in-") ? city.substring(3) : city;
  const supabase = createClient();
  
  // Parallel fetch lookup names
  const [cityRes, industryRes] = await Promise.all([
    supabase.from("cities").select("name").eq("slug", citySlug).single(),
    supabase.from("industries").select("name").eq("slug", industry).single(),
  ]);

  if (!cityRes.data || !industryRes.data) {
    return { title: "Free Job Postings in India – DesiJobs.in" };
  }

  const meta = getCityIndustryMetadata(cityRes.data.name, industryRes.data.name);
  const canonicalUrl = `https://desijobs.in/jobs/in-${citySlug}/${industry}`;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: canonicalUrl },
    twitter: {
      card: "summary",
      title: meta.title,
      description: meta.description,
    },
  };
}

export default async function CityIndustryJobsPage({ params, searchParams }: CityIndustryJobsPageProps) {
  const { city, industry } = await params;
  const sParams = await searchParams;

  const citySlug = city.startsWith("in-") ? city.substring(3) : city;
  const supabase = createClient();

  // Load records
  const [cityRes, industryRes] = await Promise.all([
    supabase.from("cities").select("*").eq("slug", citySlug).single(),
    supabase.from("industries").select("*").eq("slug", industry).single(),
  ]);

  const cityRecord = cityRes.data;
  const industryRecord = industryRes.data;

  if (!cityRecord || !industryRecord) {
    notFound();
  }

  // Load all child/neighborhood cities under this parent (e.g. matching 'slug = citySlug' or 'slug LIKE %-citySlug')
  const { data: associatedCities } = await supabase
    .from("cities")
    .select("id")
    .or(`slug.eq.${citySlug},slug.like.%-${citySlug}`);

  const cityIds = associatedCities && associatedCities.length > 0
    ? associatedCities.map((c) => c.id)
    : [cityRecord.id];

  const meta = getCityIndustryMetadata(cityRecord.name, industryRecord.name);
  const faqs = getCityIndustryFaqs(cityRecord.name, industryRecord.name);
  const faqSchema = getFaqSchema(faqs);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', url: 'https://desijobs.in' },
    { name: 'Jobs', url: 'https://desijobs.in/jobs' },
    { name: cityRecord.name + ' Jobs', url: 'https://desijobs.in/jobs/in-' + cityRecord.slug },
    { name: industryRecord.name, url: 'https://desijobs.in/jobs/in-' + cityRecord.slug + '/' + industryRecord.slug },
  ]);
  const page = sParams.page ? parseInt(sParams.page) : 1;
  const limit = 15;

  // Fetch pre-filtered jobs using cityIds array
  const { data: jobs, count } = await getJobs({
    cityIds,
    industryId: industryRecord.id,
    page,
    limit,
  });

  const totalPages = Math.ceil(count / limit);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumbs */}
          <div className="text-xs font-semibold text-gray-400 mb-4 flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-brand-600 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/jobs" className="hover:text-brand-600 transition-colors">Jobs</Link>
            <span>/</span>
            <Link href={`/jobs/in-${cityRecord.slug}`} className="hover:text-brand-600 transition-colors">{cityRecord.name}</Link>
            <span>/</span>
            <span className="text-gray-600 font-bold">{industryRecord.name}</span>
          </div>

          {/* Hero segment */}
          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 mb-8 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-brand-500/5 rounded-full -mr-8 -mt-8"></div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
              {meta.h1}
            </h1>
            <p className="text-sm md:text-base text-gray-500 mt-2 max-w-2xl leading-relaxed">
              {meta.intro}
            </p>
          </div>

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left list column */}
            <div className="lg:col-span-8 space-y-4">
              <h2 className="text-lg font-bold font-display text-gray-900 mb-3">
                {industryRecord.name} Vacancies in {cityRecord.name}
              </h2>

              {/* Salary Range Info Box */}
              {INDUSTRY_DATA[industryRecord.name]?.salary && (
                <div className="bg-brand-50 border border-brand-100 rounded-2xl px-5 py-3 flex items-center gap-3 mb-4">
                  <span className="text-brand-600 text-lg">💰</span>
                  <div>
                    <p className="text-xs font-bold text-brand-700 uppercase tracking-wide">Typical Salary Range</p>
                    <p className="text-sm font-semibold text-brand-900">{INDUSTRY_DATA[industryRecord.name].salary}</p>
                  </div>
                </div>
              )}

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
                          href={`/jobs/in-${cityRecord.slug}/${industryRecord.slug}?page=${page - 1}`}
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
                          href={`/jobs/in-${cityRecord.slug}/${industryRecord.slug}?page=${page + 1}`}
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
                    💼
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">No active {industryRecord.name} jobs in {cityRecord.name}</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                    Recruiters can list BPO, Sales, IT or Admin vacancies for free. Let local job seekers find you.
                  </p>
                  <Link
                    href="/post-job"
                    className="bg-brand-600 text-white px-4 py-2 text-xs font-bold rounded-xl hover:bg-brand-700 inline-block shadow-sm"
                  >
                    Post Free Opening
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
                  {faqs.map((faq, i) => (
                    <details key={i} className="group border-b border-gray-50 pb-3" {...(i === 0 ? { open: true } : {})}>
                      <summary className="font-bold text-sm text-gray-800 hover:text-brand-600 cursor-pointer flex justify-between items-center list-none">
                        <span>{faq.q}</span>
                        <span className="transition-transform group-open:rotate-180 font-normal text-gray-400">&darr;</span>
                      </summary>
                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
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
