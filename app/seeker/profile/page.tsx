import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { getSeekerProfile } from "@/lib/actions/seeker";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = {
  title: "Update Resume Profile | DesiJobs.in",
  description: "Complete your candidate resume. Fill in your location, expected salary, notice period, language proficiency, skills, work experience, and education.",
};

export default async function SeekerProfilePage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/seeker/profile");
  }

  // Fetch seeker complete details
  const seekerData = await getSeekerProfile(session.user.id);

  if (!seekerData.user) {
    redirect("/onboarding");
  }

  // Fetch cities, skills, and industries for dropdown selection
  const [citiesRes, skillsRes, indRes] = await Promise.all([
    supabase.from("cities").select("id, name, state").order("name", { ascending: true }),
    supabase.from("skills").select("id, name, category").order("name", { ascending: true }),
    supabase.from("industries").select("id, name").order("name", { ascending: true }),
  ]);

  const cities = citiesRes.data || [];
  const skills = skillsRes.data || [];
  const industries = indRes.data || [];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <ProfileForm
            userId={session.user.id}
            initialData={seekerData}
            cities={cities}
            skills={skills}
            industries={industries}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
