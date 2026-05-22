import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendDailyJobAlerts } from "@/lib/brevo";

// This runs on Vercel Edge or Serverless, invoked securely by Cloudflare Cron
export async function POST(request: Request) {
  // Simple cron secret protection
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const supabase = createClient();

    // 1. Fetch users subscribed to daily alerts (mocking criteria for free tier constraints)
    // We limit to 50 users per run to respect Brevo free tier and Vercel timeouts
    const { data: subscribers, error: subError } = await supabase
      .from("profiles")
      .select("id, email, full_name, role")
      .eq("role", "seeker")
      // .eq("job_alerts_enabled", true) // Assuming this column exists
      .limit(50);

    if (subError || !subscribers) {
      throw new Error("Failed to fetch subscribers");
    }

    // 2. Fetch today's urgent or popular jobs globally (to batch email content)
    const { data: latestJobs } = await supabase
      .from("jobs")
      .select("title, salary_min, salary_max, cities(name), companies(company_name)")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(5);

    if (!latestJobs || latestJobs.length === 0) {
      return NextResponse.json({ success: true, message: "No new jobs to alert." });
    }

    // Format the email body
    let jobsHtml = "<ul style='list-style: none; padding: 0;'>";
    latestJobs.forEach((job) => {
      const cityData = Array.isArray(job.cities) ? job.cities[0] : job.cities;
      const companyData = Array.isArray(job.companies) ? job.companies[0] : job.companies;
      
      const location = cityData?.name || "India";
      const company = companyData?.company_name || "Confidential";
      const salary = job.salary_max ? `₹${job.salary_max}/mo` : "Salary Undisclosed";
      jobsHtml += `
        <li style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
          <h3 style="margin: 0; color: #1f2937;">${job.title}</h3>
          <p style="margin: 4px 0; color: #4b5563; font-size: 14px;">🏢 ${company} &nbsp; | &nbsp; 📍 ${location}</p>
          <p style="margin: 0; color: #059669; font-weight: bold; font-size: 14px;">💰 ${salary}</p>
        </li>
      `;
    });
    jobsHtml += "</ul>";
    jobsHtml += `<p><a href="https://desijobs.in/jobs" style="display: inline-block; background-color: #0d9488; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">View all jobs</a></p>`;

    // 3. Dispatch emails (Batched heavily to avoid timeouts and limit Brevo API hits)
    let sentCount = 0;
    for (const sub of subscribers) {
      if (sub.email) {
        // Send email individually using Brevo (could use bulk API if strictly needed, but this works for 50 limits)
        const success = await sendDailyJobAlerts(sub.email, jobsHtml);
        if (success) sentCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Job alerts dispatched to ${sentCount} users.` 
    });

  } catch (error: any) {
    console.error("Cron Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
