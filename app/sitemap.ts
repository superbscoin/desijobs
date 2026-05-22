import { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 86400; // 24 hours

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://desijobs.in";

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const now = new Date();

  const staticUrls: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/jobs`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/companies`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/register`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  const sitemapUrls: MetadataRoute.Sitemap = [...staticUrls];

  try {
    const [{ data: cities }, { data: industries }, { data: jobs }, { data: roles }] = await Promise.all([
      supabase.from("cities").select("slug, name, is_metro"),
      supabase.from("industries").select("slug, is_popular"),
      supabase.from("jobs").select("slug, updated_at").eq("status", "active").order("created_at", { ascending: false }).limit(5000),
      supabase.from("job_roles").select("slug, is_popular"),
    ]);

    // City landing pages
    if (cities) {
      for (const city of cities) {
        sitemapUrls.push({ url: `${baseUrl}/jobs/in-${city.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.8 });
      }

      // City × industry combinations
      if (industries) {
        for (const city of cities) {
          const targetIndustries = city.is_metro ? industries : industries.filter(i => i.is_popular);
          for (const ind of targetIndustries) {
            sitemapUrls.push({ url: `${baseUrl}/jobs/in-${city.slug}/${ind.slug}`, lastModified: now, changeFrequency: "weekly", priority: city.is_metro ? 0.75 : 0.65 });
          }
        }
      }
    }

    // Role landing pages (popular roles only)
    if (roles) {
      for (const role of roles.filter(r => r.is_popular)) {
        sitemapUrls.push({ url: `${baseUrl}/jobs/${role.slug}-jobs`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
      }
    }

    // Individual job pages
    if (jobs) {
      for (const job of jobs) {
        sitemapUrls.push({ url: `${baseUrl}/jobs/${job.slug}`, lastModified: new Date(job.updated_at), changeFrequency: "weekly", priority: 0.6 });
      }
    }
  } catch (err) {
    console.error("Sitemap dynamic generation failed:", err);
  }

  return sitemapUrls;
}
