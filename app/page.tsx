import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import JobCard from "@/components/jobs/JobCard";
import LocationSelector from "@/components/jobs/LocationSelector";
import AdBanner from "@/components/ads/AdBanner";
import { createClient } from "@/lib/supabase/server";
import { 
  Search, MapPin, ShieldCheck, 
  PlusCircle, Zap, Star, 
  ArrowRight, Landmark, Users, 
  MessageSquare, Briefcase, Award 
} from "lucide-react";
import TrustBadges from "@/components/layout/TrustBadges";
import FoundersNote from "@/components/layout/FoundersNote";

export const metadata: Metadata = {
  title: "DesiJobs.in | 100% Free Mobile-First Job Portal for India",
  description: "Find local verified jobs in Delhi NCR, Mumbai, Bengaluru, Pune & Chennai. Search telecaller, delivery, driver, office boy, and mechanical vacancies with zero fees.",
};

export default async function HomePage() {
  const supabase = createClient();

  // Fetch session and all cities in parallel
  const [sessionRes, citiesRes] = await Promise.all([
    supabase.auth.getSession(),
    supabase.from("cities").select("*").order("name")
  ]);

  const session = sessionRes.data.session;
  const dbAllCities = citiesRes.data;
  let userType: string | null = null;

  if (session?.user) {
    const { data: userData } = await supabase
      .from("users")
      .select("user_type")
      .eq("id", session.user.id)
      .single();
    userType = userData?.user_type || null;
  }

  const allCities = dbAllCities || [];

  // Filter popular cities in-memory to save SQL query overhead
  const popularCitySlugs = ["delhi-ncr", "mumbai", "bengaluru", "pune", "hyderabad", "chennai"];
  const popularCities = allCities.filter((c) => popularCitySlugs.includes(c.slug));

  // Fetch 4 latest urgent/active vacancies
  const { data: dbJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      cities (*),
      companies (company_name, logo_url, is_verified)
    `)
    .eq("status", "active")
    .order("is_urgent", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(4);

  const jobsList = dbJobs || [];

  // Fetch total job counts (exact count)
  const { count: activeJobsCount } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .eq("status", "active");

  const { count: companiesCount } = await supabase
    .from("companies")
    .select("*", { count: "exact", head: true });

  // Fetch active jobs industries to calculate counts in memory
  const { data: activeJobsIndustries } = await supabase
    .from("jobs")
    .select("industry_id")
    .eq("status", "active");

  const industryCountMap: Record<number, number> = {};
  if (activeJobsIndustries) {
    activeJobsIndustries.forEach((j) => {
      if (j.industry_id) {
        industryCountMap[j.industry_id] = (industryCountMap[j.industry_id] || 0) + 1;
      }
    });
  }

  const popularIndustries = [
    { id: 1, name: "BPO & Customer Care", icon: "📞", slug: "bpo-call-centre" },
    { id: 16, name: "Logistics & Delivery", icon: "🛵", slug: "logistics-supply-chain" },
    { id: 11, name: "Retail & E-commerce", icon: "🛍️", slug: "retail-ecommerce" },
    { id: 3, name: "IT & Software Dev", icon: "💻", slug: "it-software" },
    { id: 8, name: "Healthcare & Hospital", icon: "🏥", slug: "healthcare-hospital" },
    { id: 5, name: "Banking & Finance", icon: "📊", slug: "banking-finance" },
  ];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface font-sans">
        
        {/* HERO SECTION: Ultra premium gradient look */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-surface pt-16 pb-20">
          <div className="absolute top-0 right-0 h-96 w-96 bg-brand-200/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="container mx-auto px-4 max-w-7xl relative">
            <div className="text-center max-w-4xl mx-auto space-y-6">
              
              {/* Badge promotion */}
              <div className="inline-flex items-center gap-1.5 bg-brand-50 border border-brand-100 rounded-2xl px-3.5 py-1 text-[11px] font-bold text-brand-700 mx-auto shadow-xs">
                <Zap className="h-3.5 w-3.5 fill-brand-600 text-brand-600 animate-bounce" />
                <span>100% Free Mobile-First Vernacular Hiring</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tight leading-none font-display">
                Find Local Jobs In Your <span className="text-brand-600">Preferred Language</span>
              </h1>
              
              <p className="text-sm md:text-base text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed">
                Connect directly with verified local hiring recruiters on phone or WhatsApp. Zero registration fees. Zero documentation charge. 100% safe.
              </p>

              {/* Progressive enhanced search box */}
              <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-3xl p-3 shadow-xl shadow-brand-950/5 mt-4">
                <form action="/jobs" method="GET" className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 border-b sm:border-b-0 sm:border-r border-gray-150">
                    <Search className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      name="q"
                      placeholder="Role (e.g. Telecaller, Driver, Office boy)..."
                      className="block w-full text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-hidden"
                    />
                  </div>

                  <div className="flex-1 flex items-center px-1 py-1">
                    <LocationSelector cities={allCities} />
                  </div>

                  <button
                    type="submit"
                    className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-brand-500/10 shrink-0"
                  >
                    <span>Search Vacancies</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </div>

              {/* Metro Links */}
              <div className="pt-4 space-y-2">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider block">Popular Local SEO Search Sectors</span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {popularCities.map((city) => (
                    <Link
                      key={city.id}
                      href={`/jobs/in-${city.slug}`}
                      className="bg-white hover:bg-brand-50 border border-gray-200 hover:border-brand-300 text-xs font-bold text-gray-600 hover:text-brand-700 px-4 py-2 rounded-xl transition-all shadow-xs whitespace-nowrap shrink-0"
                    >
                      Jobs in {city.name}
                    </Link>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* TRUST BADGES ROW */}
        <TrustBadges />

        {/* METRICS ROW */}
        <section className="bg-white border-b border-gray-100 py-8">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="space-y-1">
                <span className="text-3xl font-black text-brand-600 block">{activeJobsCount?.toLocaleString() || "1,500+"}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Jobs Active Today</span>
              </div>
              <div className="space-y-1 border-l border-gray-100">
                <span className="text-3xl font-black text-gray-900 block">₹0</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Ever Charged</span>
              </div>
              <div className="space-y-1 border-l border-gray-100">
                <span className="text-3xl font-black text-gray-900 block">{companiesCount?.toLocaleString() || "500+"}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Employers Registered</span>
              </div>
              <div className="space-y-1 border-l border-gray-100">
                <span className="text-3xl font-black text-brand-600 block">✅</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Scam-Free Since Day 1</span>
              </div>
            </div>
          </div>
        </section>

        {/* POPULAR INDUSTRIES SECTION */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight font-display">
                Browse Vacancies by Sector
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 font-medium leading-relaxed">
                Choose popular vernacular categories and match hiring openings instantly.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {popularIndustries.map((ind) => {
                const count = industryCountMap[ind.id] || 0;
                const countText = `${count} ${count === 1 ? "Vacancy" : "Vacancies"}`;
                return (
                  <Link
                    href={`/jobs?industry=${ind.id}`}
                    key={ind.slug}
                    className="group bg-white border border-gray-200/50 hover:border-brand-200 p-5 rounded-2xl text-center hover:bg-brand-50/10 shadow-xs hover:shadow-md hover:shadow-brand-500/5 transition-all cursor-pointer"
                  >
                    <span className="text-3xl block mb-3 filter drop-shadow-xs group-hover:scale-110 transition-transform duration-200">{ind.icon}</span>
                    <h4 className="font-extrabold text-xs text-gray-800 leading-snug font-display group-hover:text-brand-600 transition-colors">{ind.name}</h4>
                    <span className="block text-[9px] text-gray-400 font-bold mt-1.5">{countText}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* LATEST VACANCIES */}
        <section className="bg-white py-16 border-y border-gray-100">
          <div className="container mx-auto px-4 max-w-7xl">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight font-display">
                  Urgent Vacancies Live Today
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">
                  Latest openings. Contact recruiter directly on WhatsApp or phone.
                </p>
              </div>

              <Link
                href="/jobs"
                className="text-xs text-brand-600 font-bold hover:text-brand-700 flex items-center gap-1 group shrink-0"
              >
                <span>View all listings</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
              {jobsList.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            <AdBanner placement="dashboard_bottom" />
          </div>
        </section>

        {/* FOUNDER'S NOTE SECTION */}
        <FoundersNote />

        {/* SCAM GUARD WARNING BLOCK */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-500 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
              
              <div className="absolute top-0 right-0 h-48 w-48 bg-white/5 rounded-full -mr-10 -mt-10"></div>
              
              <div className="p-4 bg-white/10 rounded-2xl shrink-0 text-4xl">
                🛡️
              </div>

              <div className="space-y-3 text-center md:text-left flex-1 min-w-0">
                <div className="inline-flex items-center gap-1 bg-white/15 rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="h-3 w-3" /> Candidate Trust Guide
                </div>
                <h3 className="text-xl sm:text-2xl font-black font-display tracking-tight leading-snug">
                  DesiJobs.in is 100% Free! Never Pay Any Recruiter.
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed font-semibold">
                  We verify employers and run automated checks. Beware of recruiters asking for **laptop security charges, document verification charges, registration fees, or uniform deposit money.** Report any suspicious requests instantly to keep the portal safe!
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/jobs"
                  className="bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold py-3 px-6 rounded-2xl text-xs inline-block shadow-md transition-all whitespace-nowrap"
                >
                  Start Safe Search
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* DUAL CTA PANEL */}
        <section className="py-8 bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Seeker CTA */}
              <div className="bg-white border border-gray-200/50 p-8 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-3xl block">👤</span>
                  <h3 className="text-lg font-extrabold text-gray-900 font-display">Are you looking for a Job?</h3>
                  <p className="text-xs text-gray-500 leading-relaxed font-medium">
                    Create your free vernacular bio profile, upload your resume, select your preferred location, and reveal recruiter phone contacts directly!
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href={
                      !session
                        ? "/register"
                        : userType === "seeker"
                        ? "/seeker/dashboard"
                        : userType === "employer"
                        ? "/employer/dashboard"
                        : "/admin/dashboard"
                    }
                    className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-5 rounded-xl text-xs inline-flex items-center gap-1.5 transition-all shadow-sm shadow-brand-500/5"
                  >
                    <span>
                      {!session
                        ? "Register as Seeker"
                        : userType === "seeker"
                        ? "Go to Candidate Dashboard"
                        : userType === "employer"
                        ? "Manage Candidates"
                        : "Admin Dashboard"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Employer CTA */}
              <div className="bg-white border border-gray-200/50 p-8 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-3xl block">📢</span>
                  <h3 className="text-lg font-extrabold text-gray-900 font-display">Are you looking to Hire?</h3>
                  <p className="text-xs text-gray-500 leading-relaxed font-medium">
                    Post free hiring ads in 2 minutes. Reach millions of local, bilingual, and vernacular candidates in Delhi, Bangalore, Mumbai & more.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href={
                      !session
                        ? "/post-job"
                        : userType === "employer"
                        ? "/employer/dashboard"
                        : userType === "seeker"
                        ? "/jobs"
                        : "/admin/dashboard"
                    }
                    className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-5 rounded-xl text-xs inline-flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <span>
                      {!session
                        ? "Post Free Job Ad"
                        : userType === "employer"
                        ? "Go to Recruiter Dashboard"
                        : userType === "seeker"
                        ? "Search All Live Jobs"
                        : "Admin Dashboard"}
                    </span>
                    <PlusCircle className="h-4 w-4" />
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
