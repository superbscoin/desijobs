import { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 86400; // Cache sitemap at the Edge for 24 hours

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://desijobs.in";

  // Use admin client or direct anon access for sitemap generation
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const sitemapUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/jobs`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  try {
    // 1. Fetch all active cities
    const { data: cities } = await supabase.from("cities").select("slug");
    if (cities) {
      cities.forEach((city) => {
        sitemapUrls.push({
          url: `${baseUrl}/jobs/in-${city.slug}`,
          lastModified: new Date(),
          changeFrequency: "daily",
          priority: 0.8,
        });
      });
    }

    // 2. Fetch all popular industries
    const { data: industries } = await supabase.from("industries").select("slug");
    if (industries) {
      industries.forEach((ind) => {
        sitemapUrls.push({
          url: `${baseUrl}/jobs/in-mumbai/${ind.slug}`, // Seed a major metro industry combinations
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      });
    }

    // 3. Fetch up to 5,000 active job postings
    const { data: jobs } = await supabase
      .from("jobs")
      .select("slug, updated_at")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(5000);

    if (jobs) {
      jobs.forEach((job) => {
        sitemapUrls.push({
          url: `${baseUrl}/jobs/${job.slug}`,
          lastModified: new Date(job.updated_at),
          changeFrequency: "weekly",
          priority: 0.6,
        });
      });
    }
  } catch (err) {
    console.error("Failed to compile sitemap dynamically:", err);
  }

  return sitemapUrls;
}
