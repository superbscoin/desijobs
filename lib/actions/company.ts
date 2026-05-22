"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateCompanyProfile(data: any) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase
    .from("companies")
    .update(data)
    .eq("id", session.user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/employer/settings");
  revalidatePath("/employer/dashboard");
  return { success: true };
}
