import React from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Building2, CheckCircle, ExternalLink, MapPin, Search, Users } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Verified Companies & Top Employers | DesiJobs.in",
  description: "Browse verified direct hiring companies and employers recruiting on DesiJobs.in. Contact them directly on WhatsApp and phone for free.",
};

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q || "";
  const supabase = createClient();

  // Query verified companies
  let dbQuery = supabase
    .from("companies")
    .select("*, cities(*)")
    .order("is_verified", { ascending: false });

  if (query) {
    dbQuery = dbQuery.ilike("company_name", `%${query}%`);
  }

  const { data: companies } = await dbQuery.limit(30);

  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
            🛡️ 100% Verified Employers
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 font-display tracking-tight">
            Company Directory
          </h1>
          <p className="mt-2 text-sm text-gray-500 font-medium leading-relaxed">
            Directly connect with high-trust companies hiring blue-collar, entry-level, and office staff across India with zero hiring fees.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-12">
          <form method="GET" action="/companies" className="relative rounded-2xl shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-4.5 w-4.5 text-gray-400" />
            </div>
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Search companies (e.g. Tata, Zomato, Kirana)..."
              className="block w-full pl-11 pr-24 py-3.5 bg-white border border-gray-200 rounded-2xl text-xs font-semibold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 bottom-2 bg-brand-600 hover:bg-brand-700 text-white font-bold px-4 rounded-xl text-[10px] uppercase tracking-wider transition-all"
            >
              Search
            </button>
          </form>
          {query && (
            <div className="text-center mt-2">
              <Link href="/companies" className="text-xs text-brand-600 font-bold hover:underline">
                Clear search results
              </Link>
            </div>
          )}
        </div>

        {/* Companies List */}
        {companies && companies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {companies.map((company) => (
              <div
                key={company.id}
                className="bg-white border border-gray-150 rounded-3xl p-6 transition-all hover:shadow-lg hover:border-brand-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 bg-gray-100 border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 font-bold text-lg font-display shrink-0">
                        {company.logo_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={company.logo_url}
                            alt={company.company_name}
                            className="h-full w-full object-cover rounded-xl"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 font-display text-base flex items-center gap-1.5 leading-snug">
                          {company.company_name}
                          {company.is_verified && (
                            <span title="Verified Recruiter">
                              <CheckCircle className="h-4 w-4 text-emerald-600 fill-emerald-50 shrink-0" />
                            </span>
                          )}
                        </h3>
                        <div className="flex items-center gap-3 text-gray-500 text-xs font-semibold mt-1">
                          {company.cities ? (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {company.cities.name}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              Pan India
                            </span>
                          )}
                          {company.company_size && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3 shrink-0" />
                              {company.company_size} staff
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 font-medium leading-relaxed mb-4 line-clamp-3">
                    {company.description || "No bio description provided by recruiter. This is a verified, direct hiring employer active on DesiJobs.in."}
                  </p>
                </div>

                <div className="border-t border-gray-50 pt-4 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-[10px] font-bold text-brand-650 uppercase bg-brand-50 px-2 py-0.5 rounded-full">
                    ★ Free Recruiter
                  </span>

                  <div className="flex items-center gap-3">
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-gray-400 hover:text-gray-650 flex items-center gap-1 transition-colors"
                      >
                        <span>Website</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <Link
                      href={`/jobs?company=${company.id}`}
                      className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                    >
                      View open jobs →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-gray-150 rounded-3xl p-8 max-w-md mx-auto">
            <div className="text-3xl mb-4">🔍</div>
            <h3 className="font-bold text-gray-900 mb-1">No Companies Found</h3>
            <p className="text-xs text-gray-500 font-medium mb-6">
              We couldn&apos;t find any active employers matching your search query. Try searching for major metros or other keywords.
            </p>
            <Link
              href="/companies"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs inline-block shadow-sm transition-all"
            >
              View All Companies
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
