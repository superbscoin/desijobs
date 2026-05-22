"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createUserRecord(
  userId: string,
  userType: "seeker" | "employer" | "admin",
  fullName: string,
  phone?: string,
  email?: string
) {
  const supabase = createClient();

  // Create or update the core user registry
  const { error } = await supabase.from("users").upsert({
    id: userId,
    user_type: userType,
    full_name: fullName,
    phone: phone || null,
    email: email || null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("Failed to sync user record:", error.message);
    throw new Error(error.message);
  }

  // Pre-seed profile documents depending on user type
  if (userType === "seeker") {
    const { error: profileErr } = await supabase
      .from("seeker_profiles")
      .upsert({ id: userId });
    
    if (profileErr) console.error("Failed to seed seeker profile:", profileErr.message);
  } else if (userType === "employer") {
    const { error: companyErr } = await supabase
      .from("companies")
      .upsert({
        id: userId,
        company_name: fullName, // Start by pre-filling the company name with the contact's name
        is_verified: false,
      });

    if (companyErr) console.error("Failed to seed company profile:", companyErr.message);
  }

  revalidatePath("/");
}
