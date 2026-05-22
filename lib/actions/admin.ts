"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sendJobStatusAlert } from "@/lib/email/brevo";

async function verifyAdminSession() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Unauthorized: No session");

  const { data: user } = await supabase
    .from("users")
    .select("user_type")
    .eq("id", session.user.id)
    .single();

  if (!user || user.user_type !== "admin") {
    throw new Error("Unauthorized: Access denied. Admin eyes only!");
  }

  return session.user.id;
}

/**
 * Moderate job listing: Approve or Suspend.
 */
export async function moderateJob(
  jobId: string,
  action: "active" | "suspended" | "pending_review",
  reason?: string
) {
  await verifyAdminSession();
  const supabase = createClient();

  const { error } = await supabase
    .from("jobs")
    .update({
      status: action,
      suspension_reason: reason || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId);

  if (error) throw new Error(error.message);

  // Fetch job & employer details to send email notification
  const { data: job } = await supabase
    .from("jobs")
    .select("title, employer_id, users(email, full_name)")
    .eq("id", jobId)
    .single();

  if (job && job.users) {
    const employer = job.users as any;
    try {
      await sendJobStatusAlert(
        employer.email,
        employer.full_name || "Employer",
        job.title,
        action === "active" ? "approved" : action,
        reason
      );
    } catch (emailErr) {
      console.error("Failed to send moderation email alert:", emailErr);
    }
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/jobs");
  return { success: true };
}

/**
 * Toggle verification badge status of corporate hiring businesses.
 */
export async function verifyCompany(companyId: string, isVerified: boolean) {
  await verifyAdminSession();
  const supabase = createClient();

  const { error } = await supabase
    .from("companies")
    .update({ is_verified: isVerified })
    .eq("id", companyId);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/dashboard");
  return { success: true };
}

/**
 * Save ad codes, scam words lists, and thresholds.
 */
export async function updateAdminSettings(settings: Record<string, string>) {
  await verifyAdminSession();
  const supabase = createClient();

  const promises = Object.entries(settings).map(([key, value]) =>
    supabase.from("admin_settings").upsert({
      key,
      value,
      updated_at: new Date().toISOString(),
    })
  );

  await Promise.all(promises);

  revalidatePath("/admin/settings");
  revalidatePath("/jobs");
  return { success: true };
}
