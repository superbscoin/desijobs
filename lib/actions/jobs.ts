"use server";
import { createClient } from "@/lib/supabase/server";
import { Job, JobType, ReportReason } from "@/lib/supabase/types";
import slugify from "slugify";
import { revalidatePath } from "next/cache";

// Scan job title & description for fraudulent terms
export async function scanForScam(title: string, description: string): Promise<boolean> {
  // Query dynamic scam settings from admin_settings in the DB if available,
  // else fall back to robust defaults.
  const supabase = createClient();
  const { data: keywordSetting } = await supabase
    .from("admin_settings")
    .select("value")
    .eq("key", "scam_keywords")
    .single();

  let keywords = ["processing fee", "registration charge", "security deposit", "telegram link", "whatsapp pay", "pay to work", "deposit money"];
  if (keywordSetting?.value) {
    try {
      keywords = JSON.parse(keywordSetting.value);
    } catch {
      keywords = keywordSetting.value.split(",").map((s: string) => s.trim());
    }
  }

  const text = `${title} ${description}`.toLowerCase();
  return keywords.some((word) => text.includes(word.toLowerCase()));
}

// Fetch filtered jobs for search index
export async function getJobs(params: {
  query?: string;
  cityId?: number;
  cityIds?: number[];
  industryId?: number;
  roleId?: number;
  jobType?: JobType;
  experienceYears?: number;
  salaryMin?: number;
  isRemote?: boolean;
  page?: number;
  limit?: number;
}) {
  const supabase = createClient();
  const page = params.page || 1;
  const limit = params.limit || 15;
  const offset = (page - 1) * limit;

  // Build supabase dynamic query
  let query = supabase
    .from("jobs")
    .select(
      `
      *,
      cities (*),
      industries (*),
      job_roles (*),
      companies (company_name, logo_url, is_verified)
    `,
      { count: "exact" }
    )
    .eq("status", "active")
    .order("is_urgent", { ascending: false })
    .order("created_at", { ascending: false });

  // Text search
  if (params.query) {
    query = query.or(
      `title.ilike.%${params.query}%,description.ilike.%${params.query}%`
    );
  }

  // Filters
  if (params.cityIds && params.cityIds.length > 0) {
    query = query.in("city_id", params.cityIds);
  } else if (params.cityId) {
    query = query.eq("city_id", params.cityId);
  }
  if (params.industryId) {
    query = query.eq("industry_id", params.industryId);
  }
  if (params.roleId) {
    query = query.eq("role_id", params.roleId);
  }
  if (params.jobType) {
    query = query.eq("job_type", params.jobType);
  }
  if (params.isRemote !== undefined) {
    query = query.eq("is_remote", params.isRemote);
  }
  if (params.experienceYears !== undefined) {
    query = query.lte("experience_min", params.experienceYears);
  }
  if (params.salaryMin) {
    query = query.gte("salary_max", params.salaryMin);
  }

  // Pagination bounds
  query = query.range(offset, offset + limit - 1);

  const { data, count, error } = await query;
  if (error) {
    console.error("Error fetching jobs:", error.message);
    return { data: [], count: 0 };
  }

  return {
    data: data as Job[],
    count: count || 0,
  };
}

// Fetch single job details by unique slug
export async function getJobBySlug(slug: string): Promise<Job | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("jobs")
    .select(
      `
      *,
      cities (*),
      industries (*),
      job_roles (*),
      companies (*)
    `
    )
    .eq("slug", slug)
    .single();

  if (error) {
    console.error(`Error loading job slug ${slug}:`, error.message);
    return null;
  }

  return data as Job;
}

// Submit a job report (Fraud Alert)
export async function reportJob(params: {
  jobId: string;
  seekerId: string;
  reason: ReportReason;
  description: string;
}) {
  const supabase = createClient();
  
  // Insert report record
  const { error: insertErr } = await supabase.from("job_reports").insert({
    job_id: params.jobId,
    seeker_id: params.seekerId,
    reason: params.reason,
    description: params.description,
  });

  if (insertErr) throw new Error(insertErr.message);

  // Trigger auto-moderation check: if total reports >= threshold, auto-suspend listing
  const { data: job } = await supabase
    .from("jobs")
    .select("reports_count, title")
    .eq("id", params.jobId)
    .single();

  const currentCount = (job?.reports_count || 0) + 1;

  // Fetch suspension threshold setting
  const { data: thresholdSetting } = await supabase
    .from("admin_settings")
    .select("value")
    .eq("key", "auto_suspension_threshold")
    .single();

  const threshold = thresholdSetting ? parseInt(thresholdSetting.value) : 3;

  if (currentCount >= threshold) {
    // Auto suspend
    await supabase
      .from("jobs")
      .update({
        reports_count: currentCount,
        status: "suspended",
        suspension_reason: `Auto-suspended: Received ${currentCount} reports exceeding the safety threshold.`,
      })
      .eq("id", params.jobId);
  } else {
    // Increment reports count
    await supabase
      .from("jobs")
      .update({ reports_count: currentCount })
      .eq("id", params.jobId);
  }

  revalidatePath(`/jobs`);
}

// Increment view tracker in background
export async function incrementJobViews(jobId: string) {
  const supabase = createClient();
  // Using Supabase RPC call for database concurrency safety
  const { error } = await supabase.rpc("increment_job_views", { job_id: jobId });
  if (error) {
    console.error("View tracker RPC failed, falling back to manual increment:", error.message);
    // Manual fallback
    const { data: job } = await supabase.from("jobs").select("view_count").eq("id", jobId).single();
    if (job) {
      await supabase
        .from("jobs")
        .update({ view_count: (job.view_count || 0) + 1 })
        .eq("id", jobId);
    }
  }
}

// Create a new job posting
export async function createJob(formData: any) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Check if they have a company profile
  const { data: company } = await supabase
    .from("companies")
    .select("id, company_name, is_verified")
    .eq("id", user.id)
    .single();

  if (!company) throw new Error("Employer profile not found. Please complete onboarding.");

  // Check for fraud keywords
  const isScam = await scanForScam(formData.title, formData.description);
  const initialStatus = isScam ? "pending_review" : "active";

  // Create unique slug
  const titleSlug = slugify(formData.title, { lower: true, strict: true });
  const finalSlug = `${titleSlug}-${company.company_name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now().toString().slice(-6)}`;

  // Insert job
  const { data: job, error } = await supabase
    .from("jobs")
    .insert({
      employer_id: user.id,
      company_id: user.id, // employer id is company id in our 1-to-1 setup!
      title: formData.title,
      role_id: formData.roleId || null,
      industry_id: formData.industryId || null,
      city_id: formData.cityId || null,
      locality: formData.locality || null,
      job_type: formData.jobType,
      experience_min: formData.experienceMin,
      experience_max: formData.experienceMax || null,
      salary_min: formData.salaryMin || null,
      salary_max: formData.salaryMax || null,
      education_required: formData.educationRequired || null,
      gender_preference: formData.genderPreference || "any",
      shift_type: formData.shiftType || "any",
      languages_required: formData.languagesRequired || [],
      openings: formData.openings || 1,
      is_remote: formData.isRemote || false,
      is_urgent: formData.isUrgent || false,
      description: formData.description,
      requirements: formData.requirements || null,
      benefits: formData.benefits || null,
      contact_email: formData.contactEmail || null,
      contact_phone: formData.contactPhone || null,
      contact_whatsapp: formData.contactWhatsapp || null,
      show_contact: formData.showContact !== undefined ? formData.showContact : true,
      status: initialStatus,
      slug: finalSlug,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // Expires in 30 days
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to insert job listing:", error.message);
    throw new Error(error.message);
  }

  revalidatePath("/jobs");
  return job;
}

