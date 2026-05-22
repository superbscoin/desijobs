import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { ShieldCheck, Users, Briefcase, AlertTriangle, ChevronRight, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Control Center | DesiJobs.in",
  description: "Moderation and platform metrics.",
};

export default async function AdminDashboard() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) redirect("/login");

  const { data: userRecord } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (userRecord?.user_type !== "admin") {
    redirect("/"); // Kick out non-admins
  }

  // Fetch metrics
  const [{ count: userCount }, { count: jobCount }, { count: fraudCount }, { data: pendingJobs }] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("fraud_reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("jobs").select("id, title, company_name, created_at").eq("status", "pending_review").order("created_at", { ascending: false }).limit(10),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-brand-600" /> Platform Moderation
            </h1>
            <p className="text-gray-500 font-medium mt-1">Super Admin Control Center</p>
          </div>

          {/* Top Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500">Total Users</p>
                <p className="text-2xl font-black text-gray-900">{userCount || 0}</p>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500">Active Jobs</p>
                <p className="text-2xl font-black text-gray-900">{jobCount || 0}</p>
              </div>
            </div>

            <div className="bg-white border border-red-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500">Open Fraud Reports</p>
                <p className="text-2xl font-black text-red-600">{fraudCount || 0}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Pending Jobs Queue */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 text-lg flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
                <span>Jobs Pending Review</span>
                <span className="bg-brand-50 text-brand-700 text-xs py-1 px-2 rounded-lg">{pendingJobs?.length || 0} Open</span>
              </h3>
              
              <div className="space-y-3">
                {pendingJobs && pendingJobs.length > 0 ? (
                  pendingJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50">
                      <div>
                        <p className="font-bold text-sm text-gray-900">{job.title}</p>
                        <p className="text-xs text-gray-500">{job.company_name}</p>
                      </div>
                      <Link href={`/jobs/${job.id}`} className="text-brand-600 p-2 rounded-lg hover:bg-brand-50 transition-colors">
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <CheckCircle2 className="h-8 w-8 text-green-400 mx-auto mb-2" />
                    <p className="text-sm font-bold">Inbox Zero!</p>
                    <p className="text-xs">No pending jobs to review.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm h-fit">
              <h3 className="font-bold text-gray-900 text-lg mb-4 pb-2 border-b border-gray-100">Quick Tools</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-4 border border-gray-200 hover:border-brand-300 hover:bg-brand-50 rounded-xl transition-all">
                  <span className="block font-bold text-sm text-gray-900 mb-1">Send Mass Email / Push Notification</span>
                  <span className="block text-xs text-gray-500">Alert all users about platform updates.</span>
                </button>
                <button className="w-full text-left p-4 border border-gray-200 hover:border-brand-300 hover:bg-brand-50 rounded-xl transition-all">
                  <span className="block font-bold text-sm text-gray-900 mb-1">Manage Volunteers / City Mods</span>
                  <span className="block text-xs text-gray-500">Review applications for local moderators.</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
