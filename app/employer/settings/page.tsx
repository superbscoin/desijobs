import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import EmployerSettingsForm from "./EmployerSettingsForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Employer Settings | DesiJobs.in",
  description: "Update your company profile and manage your account.",
};

export default async function EmployerSettingsPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/employer/settings");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (profile?.user_type !== "employer" && profile?.user_type !== "admin") {
    redirect("/seeker/dashboard");
  }

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (!company) {
    redirect("/onboarding");
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="mb-6">
            <Link href="/employer/dashboard" className="text-sm font-bold text-gray-500 hover:text-brand-600 flex items-center gap-1 w-fit mb-4">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl md:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
              Employer Settings
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Update your company public profile or manage your account data.
            </p>
          </div>

          <EmployerSettingsForm initialData={company} />
        </div>
      </main>
      <Footer />
    </>
  );
}
