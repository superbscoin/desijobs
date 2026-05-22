"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Job } from "@/lib/supabase/types";
import { MapPin, Briefcase, IndianRupee, Calendar, Bookmark, Star, Zap, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toaster";
import SalaryTruthBadge from "@/components/jobs/SalaryTruthBadge";

interface JobCardProps {
  job: Job;
  initialSaved?: boolean;
}

export default function JobCard({ job, initialSaved = false }: JobCardProps) {
  const { toast } = useToast();
  const supabase = createClient();

  const [isSaved, setIsSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
    };
    getUser();
  }, [supabase]);

  // Format Salary in INR
  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return "Salary Undisclosed";
    if (min && !max) return `₹${min.toLocaleString("en-IN")}+ / month`;
    if (!min && max) return `Up to ₹${max.toLocaleString("en-IN")} / month`;
    return `₹${min?.toLocaleString("en-IN")} – ₹${max?.toLocaleString("en-IN")} / month`;
  };

  // Format experience required
  const formatExperience = (min: number, max: number | null) => {
    if (min === 0 && (!max || max === 0)) return "Freshers Welcome";
    if (min === 0 && max) return `Fresher to ${max} years`;
    if (min && !max) return `${min}+ years experience`;
    return `${min} – ${max} years experience`;
  };

  const handleSaveToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userId) {
      toast({
        title: "Login Required",
        description: "Please login as a Job Seeker to save jobs.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      if (isSaved) {
        // Unsave job
        const { error } = await supabase
          .from("saved_jobs")
          .delete()
          .eq("seeker_id", userId)
          .eq("job_id", job.id);

        if (error) throw error;
        setIsSaved(false);
        toast({
          title: "Job Unsaved",
          description: "This job listing has been removed from your saved list.",
          variant: "success",
        });
      } else {
        // Save job
        const { error } = await supabase
          .from("saved_jobs")
          .insert({ seeker_id: userId, job_id: job.id });

        if (error) throw error;
        setIsSaved(true);
        toast({
          title: "Job Saved! ⭐",
          description: "Keep track of this opening in your Saved Jobs list.",
          variant: "success",
        });
      }
    } catch (err: any) {
      toast({
        title: "Operation Failed",
        description: err.message || "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Generate color palette based on company name
  const companyInitial = job.companies?.company_name?.charAt(0).toUpperCase() || job.title.charAt(0).toUpperCase();
  const colors = [
    "bg-red-50 text-red-600 border-red-100",
    "bg-orange-50 text-orange-600 border-orange-100",
    "bg-amber-50 text-amber-600 border-amber-100",
    "bg-green-50 text-green-600 border-green-100",
    "bg-teal-50 text-teal-600 border-teal-100",
    "bg-blue-50 text-blue-600 border-blue-100",
    "bg-indigo-50 text-indigo-600 border-indigo-100",
    "bg-purple-50 text-purple-600 border-purple-100",
  ];
  const charCodeSum = companyInitial.charCodeAt(0) || 0;
  const colorClass = colors[charCodeSum % colors.length];

  // Set colors for Job Type Badges
  const typeColors: Record<string, string> = {
    full_time: "bg-blue-50 text-blue-700 border-blue-100",
    part_time: "bg-amber-50 text-amber-700 border-amber-100",
    work_from_home: "bg-green-50 text-green-700 border-green-100",
    internship: "bg-purple-50 text-purple-700 border-purple-100",
    contract: "bg-indigo-50 text-indigo-700 border-indigo-100",
    freelance: "bg-pink-50 text-pink-700 border-pink-100",
  };
  const typeLabel: Record<string, string> = {
    full_time: "Full Time",
    part_time: "Part Time",
    work_from_home: "Work From Home",
    internship: "Internship",
    contract: "Contract",
    freelance: "Freelance",
  };

  const timeAgo = (dateStr: string) => {
    const createdDate = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return "Today";
    if (diffDays === 2) return "1 day ago";
    return `${diffDays - 1} days ago`;
  };

  const router = useRouter();

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigating if the user clicked the bookmark button
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    router.push(`/jobs/${job.slug}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="block bg-surface-card border border-gray-200/60 rounded-2xl p-5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-600/5 transition-all duration-200 cursor-pointer relative smooth-transition"
    >
      <div className="flex gap-4">
        {/* Company Logo slot with CSS low-bandwidth control */}
        <div className="relative h-12 w-12 rounded-xl border border-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0 bg-white shadow-xs">
          {job.companies?.logo_url ? (
            <>
              {/* Image node (hides in low bandwidth mode) */}
              <img
                src={job.companies.logo_url}
                alt={job.companies.company_name}
                className="company-logo-image h-full w-full object-cover"
                loading="lazy"
              />
              {/* Pure CSS fallback node (visible ONLY in low bandwidth mode) */}
              <div className={`hidden company-logo-fallback absolute inset-0 items-center justify-center font-bold text-base rounded-xl ${colorClass}`}>
                {companyInitial}
              </div>
            </>
          ) : (
            <div className={`h-full w-full flex items-center justify-center font-bold text-base rounded-xl ${colorClass}`}>
              {companyInitial}
            </div>
          )}
        </div>

        {/* Content Panel */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-gray-500 truncate max-w-[180px]">
              {job.companies?.company_name}
            </span>
            {job.companies?.is_verified && (
              <span title="Verified Employer">
                <CheckCircle2 className="h-3.5 w-3.5 fill-green-500 text-white flex-shrink-0" />
              </span>
            )}
            {job.is_urgent && (
              <span className="inline-flex items-center gap-0.5 bg-red-50 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-100 animate-pulse">
                <Zap className="h-2.5 w-2.5 fill-red-600 text-red-600" />
                Urgent
              </span>
            )}
          </div>

          <h3 className="text-base font-bold font-display text-gray-900 mt-1 mb-2 leading-snug hover:text-brand-600 transition-colors truncate">
            {job.title}
          </h3>

          {/* Job Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-4 text-xs text-gray-500 font-medium mb-4">
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">
                {job.locality ? `${job.locality}, ` : ""}
                {job.cities?.name || "India"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
              <Briefcase className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">
                {formatExperience(job.experience_min, job.experience_max)}
              </span>
            </div>

            <div className="flex flex-col col-span-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <IndianRupee className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                <span className="truncate font-semibold text-gray-700">
                  {formatSalary(job.salary_min, job.salary_max)}
                </span>
              </div>
              {job.salary_max && (
                <SalaryTruthBadge 
                  jobRole={job.title} 
                  city={job.cities?.name || ""} 
                  offeredMaxSalary={job.salary_max} 
                />
              )}
            </div>
          </div>

          {/* Card footer details */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              {/* Type Badge */}
              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${typeColors[job.job_type]}`}>
                {typeLabel[job.job_type]}
              </span>

              {job.application_count > 0 && (
                <span className="text-[11px] text-gray-400 font-medium">
                  {job.application_count} applied
                </span>
              )}
            </div>

            <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {timeAgo(job.created_at)}
            </span>
          </div>
        </div>

        {/* Floating Bookmark Button */}
        <button
          onClick={handleSaveToggle}
          disabled={loading}
          className={`h-8 w-8 rounded-full border flex items-center justify-center flex-shrink-0 shadow-xs cursor-pointer smooth-transition self-start ${
            isSaved
              ? "bg-brand-500 border-brand-500 text-white"
              : "bg-white border-gray-200 text-gray-400 hover:text-brand-600 hover:border-brand-200"
          }`}
          aria-label={isSaved ? "Unsave job" : "Save job"}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-white" : ""}`} />
        </button>
      </div>
    </div>
  );
}
