import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Query the custom users profiles
        const { data: existingUser } = await supabase
          .from("users")
          .select("user_type")
          .eq("id", user.id)
          .single();

        if (!existingUser) {
          // Primary admin email checking & auto-provisioning
          if (user.email === "superbs.co@gmail.com") {
            const { error: adminErr } = await supabase.from("users").upsert({
              id: user.id,
              user_type: "admin",
              full_name: "System Admin",
              email: user.email,
              updated_at: new Date().toISOString(),
            });
            if (!adminErr) {
              return NextResponse.redirect(`${origin}/admin/dashboard`);
            }
          }
          
          // Non-admin new users go to onboarding selection
          return NextResponse.redirect(`${origin}/onboarding`);
        }

        // Redirect existing users based on role
        const redirectTo = existingUser.user_type === "admin"
          ? "/admin/dashboard"
          : existingUser.user_type === "employer"
          ? "/employer/dashboard"
          : "/seeker/dashboard";

        return NextResponse.redirect(`${origin}${redirectTo}`);
      }
    }
  }

  // Auth failed fallbacks
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
