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
import { getCityJobsMetadata, getCityFaqs, getFaqSchema, getBreadcrumbSchema } from "@/lib/data/seo-content";
import { MapPin, Briefcase, IndianRupee, HelpCircle } from "lucide-react";

interface CityJobsPageProps {
  params: Promise<{
    city: string; // e.g. "in-mumbai"
  }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export async function generateMetadata({ params }: CityJobsPageProps): Promise<Metadata> {
  const { city } = await params;
  
  // Extract slug name, e.g. "in-mumbai" -> "mumbai"
  const citySlug = city.startsWith("in-") ? city.substring(3) : city;
  const supabase = createClient();
  const { data: cityRecord } = await supabase
    .from("cities")
    .select("name")
    .eq("slug", citySlug)
    .single();

  if (!cityRecord) {
    return { title: "Jobs in India – DesiJobs.in" };
  }

  const meta = getCityJobsMetadata(cityRecord.name);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `https://desijobs.in/jobs/in-${city}` },
    twitter: { card: "summary", title: meta.title, description: meta.description },
  };
}

export default async function CityJobsPage({ params, searchParams }: CityJobsPageProps) {
  const { city } = await params;
  const sParams = await searchParams;

  const citySlug = city.startsWith("in-") ? city.substring(3) : city;
  const supabase = createClient();

  // Load the parent city record
  const { data: cityRecord } = await supabase
    .from("cities")
    .select("*")
    .eq("slug", citySlug)
    .single();

  if (!cityRecord) {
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

  const meta = getCityJobsMetadata(cityRecord.name);
  const page = sParams.page ? parseInt(sParams.page) : 1;
  const limit = 15;

  // Fetch jobs for this city using cityIds array
  const { data: jobs, count } = await getJobs({
    cityIds,
    page,
    limit,
  });

  const totalPages = Math.ceil(count / limit);

  const faqs = getCityFaqs(cityRecord.name);
  const faqSchema = getFaqSchema(faqs);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', url: 'https://desijobs.in' },
    { name: 'Jobs', url: 'https://desijobs.in/jobs' },
    { name: `Jobs in ${cityRecord.name}`, url: `https://desijobs.in/jobs/in-${cityRecord.slug}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumbs */}
          <div className="text-xs font-semibold text-gray-400 mb-4 flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-brand-600 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/jobs" className="hover:text-brand-600 transition-colors">Jobs</Link>
            <span>/</span>
            <span className="text-gray-600 font-bold">{cityRecord.name}</span>
          </div>

          {/* Dynamic Hero banner */}
          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 md:p-8 mb-8 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-brand-500/5 rounded-full -mr-8 -mt-8"></div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
              {meta.h1}
            </h1>
            <p className="text-sm md:text-base text-gray-500 mt-2 max-w-2xl leading-relaxed">
              {meta.intro}
            </p>
          </div>

          {/* Core Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* List column */}
            <div className="lg:col-span-8 space-y-4">
              <h2 className="text-lg font-bold font-display text-gray-900 mb-3">
                Latest Job Vacancies in {cityRecord.name}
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
                          href={`/jobs/in-${cityRecord.slug}?page=${page - 1}`}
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
                          href={`/jobs/in-${cityRecord.slug}?page=${page + 1}`}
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
                    📍
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">No active jobs in {cityRecord.name}</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                    Be the first to post a job vacancy in {cityRecord.name}. Standard ads are 100% free!
                  </p>
                  <Link
                    href="/post-job"
                    className="bg-brand-600 text-white px-4 py-2 text-xs font-bold rounded-xl hover:bg-brand-700 inline-block shadow-sm"
                  >
                    Post Free Job ad
                  </Link>
                </div>
              )}

              {/* FAQ Schema Accordion (Huge SEO Advantage) */}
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

            {/* Sidebar column */}
            <aside className="lg:col-span-4 space-y-6">
              <AdBanner placement="sidebar_desktop" />
              
              {/* Popular cities shortcuts */}
              <div className="bg-white border border-gray-200/50 rounded-3xl p-5 space-y-3 shadow-sm">
                <h4 className="font-bold text-gray-800 font-display text-sm">Jobs in Nearby Metros</h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Link href="/jobs/in-mumbai" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Mumbai</Link>
                  <Link href="/jobs/in-delhi" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Delhi</Link>
                  <Link href="/jobs/in-bangalore" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Bangalore</Link>
                  <Link href="/jobs/in-hyderabad" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Hyderabad</Link>
                  <Link href="/jobs/in-chennai" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Chennai</Link>
                  <Link href="/jobs/in-pune" className="px-3 py-1.5 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl text-gray-600 hover:text-brand-700 transition-colors">Pune</Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
