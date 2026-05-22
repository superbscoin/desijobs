import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { moderateJob, verifyCompany } from "@/lib/actions/admin";
import { 
  AlertTriangle, ShieldCheck, CheckCircle2, 
  Users, Settings, Eye, ExternalLink, 
  Building2, XCircle, FileSpreadsheet, Lock 
} from "lucide-react";
import AdminDashboardClient from "./AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Super Controls | DesiJobs.in",
  description: "DesiJobs portal operator terminal. Moderate scams, verify companies, update layout ad tags, and set auto-moderation thresholds.",
};

export default async function AdminDashboardPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/admin/dashboard");
  }

  // Fetch current user and verify admin permission
  const { data: profile } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (!profile || profile.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  // Fetch comprehensive admin stats
  const [jobsRes, usersRes, companiesRes, reportsRes] = await Promise.all([
    supabase.from("jobs").select("status, view_count, application_count"),
    supabase.from("users").select("user_type"),
    supabase.from("companies").select("is_verified, company_name, gstin, id"),
    supabase.from("job_reports").select("*, jobs(title, id)"),
  ]);

  const allJobs = jobsRes.data || [];
  const allUsers = usersRes.data || [];
  const allCompanies = companiesRes.data || [];
  const allReports = reportsRes.data || [];

  // Computed metrics
  const totalJobsCount = allJobs.length;
  const activeJobsCount = allJobs.filter((j) => j.status === "active").length;
  const pendingJobsCount = allJobs.filter((j) => j.status === "pending_review").length;
  const suspendedJobsCount = allJobs.filter((j) => j.status === "suspended").length;

  const totalSeekersCount = allUsers.filter((u) => u.user_type === "seeker").length;
  const totalEmployersCount = allUsers.filter((u) => u.user_type === "employer").length;
  const totalViews = allJobs.reduce((sum, j) => sum + (j.view_count || 0), 0);
  const totalApplications = allJobs.reduce((sum, j) => sum + (j.application_count || 0), 0);

  // Fetch jobs pending moderation review
  const { data: pendingJobs } = await supabase
    .from("jobs")
    .select(`
      *,
      cities (name),
      companies (company_name, logo_url, is_verified)
    `)
    .in("status", ["pending_review", "suspended"])
    .order("reports_count", { ascending: false })
    .order("created_at", { ascending: false });

  // Fetch companies requesting verification (unverified companies with GSTIN filled)
  const { data: verificationRequests } = await supabase
    .from("companies")
    .select(`
      *,
      cities (name)
    `)
    .eq("is_verified", false)
    .not("gstin", "is", null)
    .order("created_at", { ascending: false });

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8 font-sans">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* Header Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-red-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-wider">
                  <Lock className="h-3 w-3" /> System Terminal
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
                  Operator Control Console
                </h1>
              </div>
              <p className="text-sm text-gray-500 font-semibold mt-1">
                Portal Management for <span className="text-gray-800 font-bold">superbs.co@gmail.com</span>
              </p>
            </div>

            <Link
              href="/admin/settings"
              className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Settings className="h-4.5 w-4.5" />
              <span>Modify Global Ads & scam keys</span>
            </Link>
          </div>

          {/* Operator Widgets Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Flagged/Pending Audit</span>
                <span className="text-2xl font-black text-amber-600 leading-none">{pendingJobsCount}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Verified Companies</span>
                <span className="text-2xl font-black text-indigo-700 leading-none">
                  {allCompanies.filter(c => c.is_verified).length}
                </span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Candidates</span>
                <span className="text-2xl font-black text-teal-600 leading-none">{totalSeekersCount}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200/50 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Listings</span>
                <span className="text-2xl font-black text-emerald-600 leading-none">{activeJobsCount}</span>
              </div>
            </div>
          </div>

          {/* Interactive Control Client Component */}
          <AdminDashboardClient 
            initialPendingJobs={pendingJobs || []}
            initialRequests={verificationRequests || []}
            allReports={allReports}
            allCompaniesCount={allCompanies.length}
            allEmployersCount={totalEmployersCount}
            totalViews={totalViews}
            totalApplications={totalApplications}
            totalJobsCount={totalJobsCount}
            suspendedCount={suspendedJobsCount}
          />

        </div>
      </main>
      <Footer />
    </>
  );
}
