import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import JobCard from "@/components/jobs/JobCard";
import { ShieldCheck, MapPin, Factory, Star, StarHalf, MessageSquare, Briefcase } from "lucide-react";

interface CompanyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CompanyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createClient();
  const { data: company } = await supabase
    .from("companies")
    .select("company_name, description")
    .eq("slug", slug)
    .single();

  if (!company) return { title: "Company Not Found" };

  return {
    title: `${company.company_name} Careers & Reviews | DesiJobs.in`,
    description: `Read reviews, interview experiences, and view latest job openings at ${company.company_name}. Apply for free on DesiJobs.in.`,
  };
}

// Helper to render rating bars
const RatingBar = ({ label, score }: { label: string; score: number }) => {
  const percentage = Math.min(100, Math.max(0, (score / 5) * 100));
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-gray-700 w-32 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-amber-400 rounded-full transition-all" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs font-bold text-gray-900 w-8 text-right">{score ? score.toFixed(1) : "N/A"}</span>
    </div>
  );
};

export default async function CompanyPage({ params }: CompanyPageProps) {
  const { slug } = await params;
  const supabase = createClient();

  const { data: company } = await supabase
    .from("companies")
    .select("*, cities(name), industries(name)")
    .eq("slug", slug)
    .single();

  if (!company) {
    notFound();
  }

  // Fetch active jobs
  const { data: jobs } = await supabase
    .from("jobs")
    .select("*, cities(*), companies(company_name, logo_url, is_verified)")
    .eq("company_id", company.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  // Fetch ratings summary
  const { data: ratingsSummary } = await supabase
    .from("company_rating_summary")
    .select("*")
    .eq("rated_company_id", company.id)
    .single();

  const isVerified = company.verification_tier && company.verification_tier !== "registered";

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface font-sans py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          
          {/* Company Hero */}
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="h-24 w-24 md:h-32 md:w-32 rounded-2xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center shrink-0">
                {company.logo_url ? (
                  <Image src={company.logo_url} alt={company.company_name} width={100} height={100} className="rounded-xl object-contain" />
                ) : (
                  <span className="text-4xl font-bold text-gray-300 font-display">{company.company_name.charAt(0)}</span>
                )}
              </div>
              
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-black text-gray-900 font-display">{company.company_name}</h1>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-lg border border-green-200">
                      <ShieldCheck className="h-3 w-3" /> VERIFIED EMPLOYER
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-500">
                  {company.cities && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-brand-500" />
                      {company.cities.name}
                    </div>
                  )}
                  {company.industries && (
                    <div className="flex items-center gap-1">
                      <Factory className="h-4 w-4 text-brand-500" />
                      {company.industries.name}
                    </div>
                  )}
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {ratingsSummary?.overall_rating || "New"} 
                    <span className="text-amber-600/70 ml-1">({ratingsSummary?.total_ratings || 0} reviews)</span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                  {company.description || "No description provided yet."}
                </p>
              </div>

              <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0">
                <a href="#jobs" className="block w-full text-center bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-xs">
                  View {jobs?.length || 0} Openings
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Ratings & Reviews */}
            <div className="lg:col-span-1 space-y-8">
              
              {/* Ratings Breakdown */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 font-display mb-6 flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                  Employee Ratings
                </h3>

                {ratingsSummary && ratingsSummary.total_ratings > 0 ? (
                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <span className="text-4xl font-black text-gray-900">{ratingsSummary.overall_rating}</span>
                      <span className="text-gray-400 font-bold ml-1">/ 5</span>
                    </div>

                    <RatingBar label="Offer Genuineness" score={ratingsSummary.offer_genuineness_avg} />
                    <RatingBar label="Salary Paid on Time" score={ratingsSummary.salary_on_time_avg} />
                    <RatingBar label="Workplace Safety" score={ratingsSummary.workplace_safety_avg} />
                    <RatingBar label="HR Behaviour" score={ratingsSummary.hr_behaviour_avg} />
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-400">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-xs font-semibold">No ratings submitted yet.</p>
                  </div>
                )}

                <button className="w-full mt-6 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 font-bold py-2 rounded-xl text-xs transition-colors">
                  Rate this Employer
                </button>
              </div>

              {/* Fraud Report Teaser */}
              <div className="bg-red-50 border border-red-100 rounded-3xl p-5">
                <h4 className="font-bold text-red-800 text-sm mb-1">Spot something wrong?</h4>
                <p className="text-xs text-red-600/80 mb-3 leading-relaxed">
                  DesiJobs.in never charges fees. If this company asked you for money, report them instantly.
                </p>
                <Link href="/contact" className="text-xs font-bold text-red-700 bg-white px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 inline-block">
                  🚨 Report Fraud
                </Link>
              </div>
            </div>

            {/* Right Column: Jobs */}
            <div className="lg:col-span-2" id="jobs">
              <h3 className="text-xl font-bold text-gray-900 font-display mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-brand-600" />
                Active Vacancies ({jobs?.length || 0})
              </h3>

              {jobs && jobs.length > 0 ? (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-3xl p-10 text-center shadow-xs">
                  <Briefcase className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <h4 className="font-bold text-gray-900 mb-1">No active jobs</h4>
                  <p className="text-xs text-gray-500">This company currently doesn't have any open vacancies.</p>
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
