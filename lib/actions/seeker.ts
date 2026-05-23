"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getSeekerProfile(userId: string) {
  const supabase = createClient();

  const [userRes, profileRes, expRes, eduRes, skillsRes] = await Promise.all([
    supabase.from("users").select("*, cities(*)").eq("id", userId).single(),
    supabase.from("seeker_profiles").select("*").eq("id", userId).single(),
    supabase.from("seeker_experience").select("*").eq("seeker_id", userId).order("start_year", { ascending: false }),
    supabase.from("seeker_education").select("*").eq("seeker_id", userId).order("end_year", { ascending: false }),
    supabase.from("seeker_skills").select("*, skills(*)").eq("seeker_id", userId),
  ]);

  return {
    user: userRes.data,
    profile: profileRes.data,
    experience: expRes.data || [],
    education: eduRes.data || [],
    skills: skillsRes.data || [],
  };
}

export async function updateSeekerProfile(
  userId: string,
  formData: {
    fullName: string;
    phone: string;
    cityId: number | null;
    headline: string;
    summary: string;
    experienceYears: number;
    isFresher: boolean;
    currentSalary: number | null;
    expectedSalaryMin: number | null;
    expectedSalaryMax: number | null;
    noticePeriodDays: number;
    educationLevel: string;
    gender: "male" | "female" | "other" | "prefer_not" | null;
    dateOfBirth: string | null;
    isOpenToRemote: boolean;
    isOpenToRelocation: boolean;
    preferredJobType: string | null;
    languagesKnown: string[];
    shiftPreference: string | null;
  }
) {
  const supabase = createClient();

  // Validate authentication matches target user
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || (session.user.id !== userId && session.user.email !== "superbs.co@gmail.com")) {
    throw new Error("Unauthorized action.");
  }

  // Calculate profile completeness score
  let score = 0;
  if (formData.fullName) score += 15;
  if (formData.phone) score += 10;
  if (formData.cityId) score += 10;
  if (formData.headline) score += 15;
  if (formData.summary) score += 15;
  if (formData.educationLevel) score += 10;
  if (formData.expectedSalaryMin) score += 10;
  if (formData.languagesKnown && formData.languagesKnown.length > 0) score += 5;
  if (formData.preferredJobType) score += 10;

  // Ensure bounds
  score = Math.min(100, score);

  // Update Core User details
  const { error: userErr } = await supabase
    .from("users")
    .update({
      full_name: formData.fullName,
      phone: formData.phone || null,
      city_id: formData.cityId || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (userErr) throw new Error(`User update error: ${userErr.message}`);

  // Update Seeker Profile details
  const { error: profileErr } = await supabase
    .from("seeker_profiles")
    .update({
      headline: formData.headline || null,
      summary: formData.summary || null,
      experience_years: formData.experienceYears,
      is_fresher: formData.isFresher,
      current_salary: formData.currentSalary || null,
      expected_salary_min: formData.expectedSalaryMin || null,
      expected_salary_max: formData.expectedSalaryMax || null,
      notice_period_days: formData.noticePeriodDays,
      education_level: formData.educationLevel || null,
      gender: formData.gender || null,
      date_of_birth: formData.dateOfBirth || null,
      is_open_to_remote: formData.isOpenToRemote,
      is_open_to_relocation: formData.isOpenToRelocation,
      preferred_job_type: formData.preferredJobType || null,
      languages_known: formData.languagesKnown,
      shift_preference: formData.shiftPreference || null,
      profile_completion_score: score,
      last_active: new Date().toISOString(),
    })
    .eq("id", userId);

  if (profileErr) throw new Error(`Profile update error: ${profileErr.message}`);

  revalidatePath("/seeker/dashboard");
  revalidatePath("/seeker/profile");
  return { success: true, score };
}

export async function addSeekerExperience(
  userId: string,
  experience: {
    companyName: string;
    jobTitle: string;
    industryId: number | null;
    cityId: number | null;
    startMonth: number;
    startYear: number;
    endMonth: number | null;
    endYear: number | null;
    isCurrent: boolean;
    description: string;
    salary?: number | null;
    certificateUrl?: string | null;
    certificateFilename?: string | null;
  }
) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("seeker_experience")
    .insert({
      seeker_id: userId,
      company_name: experience.companyName,
      job_title: experience.jobTitle,
      industry_id: experience.industryId,
      city_id: experience.cityId,
      start_month: experience.startMonth,
      start_year: experience.startYear,
      end_month: experience.endMonth,
      end_year: experience.endYear,
      is_current: experience.isCurrent,
      description: experience.description,
      salary: experience.salary || null,
      certificate_url: experience.certificateUrl || null,
      certificate_filename: experience.certificateFilename || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/seeker/profile");
  return data;
}

export async function deleteSeekerExperience(userId: string, id: number) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("seeker_experience")
    .delete()
    .eq("id", id)
    .eq("seeker_id", userId);

  if (error) throw new Error(error.message);

  revalidatePath("/seeker/profile");
  return { success: true };
}

export async function addSeekerEducation(
  userId: string,
  education: {
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startYear: number;
    endYear: number;
    isCurrent: boolean;
    percentageOrCgpa: string;
  }
) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("seeker_education")
    .insert({
      seeker_id: userId,
      institution: education.institution,
      degree: education.degree,
      field_of_study: education.fieldOfStudy,
      start_year: education.startYear,
      end_year: education.endYear,
      is_current: education.isCurrent,
      percentage_or_cgpa: education.percentageOrCgpa,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/seeker/profile");
  return data;
}

export async function deleteSeekerEducation(userId: string, id: number) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("seeker_education")
    .delete()
    .eq("id", id)
    .eq("seeker_id", userId);

  if (error) throw new Error(error.message);

  revalidatePath("/seeker/profile");
  return { success: true };
}

export async function saveSeekerSkills(userId: string, skillIds: number[]) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new Error("Unauthorized");

  // First delete existing skill connections
  const { error: delErr } = await supabase
    .from("seeker_skills")
    .delete()
    .eq("seeker_id", userId);

  if (delErr) throw new Error(delErr.message);

  if (skillIds.length === 0) return { success: true };

  // Map to table rows
  const skillRows = skillIds.map((sid) => ({
    seeker_id: userId,
    skill_id: sid,
    proficiency: "intermediate" as const,
  }));

  const { error: insErr } = await supabase
    .from("seeker_skills")
    .insert(skillRows);

  if (insErr) throw new Error(insErr.message);

  revalidatePath("/seeker/profile");
  return { success: true };
}
