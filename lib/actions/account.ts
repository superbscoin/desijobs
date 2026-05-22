"use server";

import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function deleteAccount() {
  const supabase = createClient();
  
  // Verify session securely
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session?.user) {
    throw new Error("Unauthorized: Please log in again to delete your account.");
  }

  const userId = session.user.id;

  try {
    // We use the admin client to delete the user from auth.users
    // Because of ON DELETE CASCADE, this will delete their record in 
    // `users`, `seeker_profiles`, `companies`, `jobs`, `applications`, etc.
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);

    if (deleteError) {
      console.error("Account deletion failed:", deleteError);
      throw new Error("Failed to delete account. Please try again later or contact support.");
    }

    // Attempt to sign out the user locally, though they are already deleted
    await supabase.auth.signOut();
    
    revalidatePath("/", "layout");
    
    return { success: true };
  } catch (err: any) {
    console.error("Account Deletion Exception:", err);
    throw new Error(err.message || "An unexpected error occurred during account deletion.");
  }
}
