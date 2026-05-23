"use client";
import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toaster";
import { 
  Briefcase, MapPin, DollarSign, CheckCircle2, 
  Trash2, Eye, GitCompare, RefreshCw, Calendar, 
  Building2, GraduationCap, Clock, Globe 
} from "lucide-react";

interface SavedJobsClientProps {
  initialJobs: any[];
  userId: string;
}

export default function SavedJobsClient({ initialJobs, userId }: SavedJobsClientProps) {
  const [jobs, setJobs] = useState<any[]>(initialJobs);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const { toast } = useToast();
  const supabase = createClient();

  const handleCheckboxToggle = (jobId: string) => {
    if (selectedIds.includes(jobId)) {
      setSelectedIds(selectedIds.filter(id => id !== jobId));
    } else {
      if (selectedIds.length >= 3) {
        toast({
          title: "Limit Reached",
          description: "You can compare up to 3 jobs at the same time.",
          variant: "destructive"
        });
        return;
      }
      setSelectedIds([...selectedIds, jobId]);
    }
  };

  const handleRemove = async (jobId: string) => {
    try {
      setIsRemoving(jobId);
      const { error } = await supabase
        .from("saved_jobs")
        .delete()
        .eq("seeker_id", userId)
        .eq("job_id", jobId);

      if (error) throw error;

      setJobs(jobs.filter(j => j.id !== jobId));
      setSelectedIds(selectedIds.filter(id => id !== jobId));
      toast({
        title: "Job Unsaved",
        description: "Listing removed from your saved list.",
        variant: "success"
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to remove saved job.",
        variant: "destructive"
      });
    } finally {
      setIsRemoving(null);
    }
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  // Compare logic: Get full job info for selected IDs
  const comparedJobs = jobs.filter(j => selectedIds.includes(j.id));

  // Helper to determine the highest salary among compared jobs
  const maxSalary = comparedJobs.reduce((max, job) => {
    const sal = job.salary_max || job.salary_min || 0;
    return sal > max ? sal : max;
  }, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-gray-900 tracking-tight flex items-center gap-2">
            <GitCompare className="h-7 w-7 text-brand-600" />
            <span>Saved Jobs & Comparison Matrix</span>
          </h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">
            Track your favorites and select up to 3 listings to compare salaries, locations, and benefits side-by-side.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <button
            onClick={clearSelection}
            className="text-xs font-bold text-gray-500 hover:text-brand-600 flex items-center gap-1 cursor-pointer bg-white border border-gray-200 rounded-xl px-3.5 py-2 transition-colors shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Clear Selection ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white border border-gray-150 rounded-3xl p-12 text-center shadow-xs max-w-xl mx-auto">
          <span className="text-4xl block mb-4">⭐</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Your saved list is empty</h3>
          <p className="text-xs text-gray-500 mb-6 leading-relaxed">
            When browsing vacancies on our map or city pages, click the star icon to save listings. We will store them here for you to review later.
          </p>
          <Link
            href="/jobs"
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs inline-block shadow-sm transition-all"
          >
            Browse Openings Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* JOBS CHECKLIST COLUMN */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
              All Saved Openings ({jobs.length})
            </h2>

            <div className="space-y-3.5">
              {jobs.map((job) => {
                const isChecked = selectedIds.includes(job.id);
                const salaryText = job.salary_min
                  ? job.salary_max
                    ? `₹${(job.salary_min/1000).toFixed(0)}k - ₹${(job.salary_max/1000).toFixed(0)}k/mo`
                    : `₹${(job.salary_min/1000).toFixed(0)}k+/mo`
                  : "Salary Undisclosed";

                return (
                  <div 
                    key={job.id} 
                    className={`bg-white border rounded-2xl p-4 sm:p-5 flex items-start gap-4 transition-all duration-200 ${
                      isChecked 
                        ? "border-brand-600 ring-2 ring-brand-100 shadow-sm" 
                        : "border-gray-200/80 hover:border-brand-200"
                    }`}
                  >
                    {/* Checkbox */}
                    <div className="pt-1.5 shrink-0 select-none">
                      <label className="relative flex items-center justify-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleCheckboxToggle(job.id)}
                          className="sr-only"
                        />
                        <div className={`h-5 w-5 rounded-lg border-2 transition-colors flex items-center justify-center ${
                          isChecked 
                            ? "bg-brand-600 border-brand-600 text-white" 
                            : "border-gray-300 bg-white hover:border-brand-400"
                        }`}>
                          {isChecked && <CheckCircle2 className="h-4.5 w-4.5 stroke-[3]" />}
                        </div>
                      </label>
                    </div>

                    {/* Job Details Card Body */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider block">
                            {job.companies?.company_name}
                          </span>
                          <h4 className="font-bold text-sm text-gray-900 leading-snug truncate hover:text-brand-600 mt-0.5">
                            <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                          </h4>
                        </div>
                        
                        <button
                          onClick={() => handleRemove(job.id)}
                          disabled={isRemoving === job.id}
                          className="text-gray-400 hover:text-red-600 transition-colors p-1"
                          title="Unsave Job"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                          {job.locality ? `${job.locality}, ${job.cities?.name}` : job.cities?.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                          {salaryText}
                        </span>
                      </div>

                      <div className="flex gap-2 flex-wrap pt-1">
                        <span className="bg-gray-50 border border-gray-150 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                          {job.job_type === "full_time" ? "Full Time" : "Part Time"}
                        </span>
                        {job.is_remote && (
                          <span className="bg-indigo-50 border border-indigo-150 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                            Remote / WFH
                          </span>
                        )}
                        {job.is_urgent && (
                          <span className="bg-amber-50 border border-amber-150 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-lg animate-pulse">
                            Urgent
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* COMPARISON MATRIX COLUMN */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
              Job Comparison Matrix ({comparedJobs.length}/3 selected)
            </h2>

            {comparedJobs.length < 2 ? (
              <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl p-8 text-center text-gray-500">
                <GitCompare className="h-8 w-8 text-gray-350 mx-auto mb-3" />
                <h4 className="font-bold text-gray-800 text-sm mb-1">Select at least 2 jobs</h4>
                <p className="text-[11px] text-gray-400 max-w-xs mx-auto leading-relaxed">
                  Check the checkboxes on the left side to compare their salaries, settings, and recruiter contact scores in a tabular matrix.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="p-3.5 font-bold text-gray-400 uppercase tracking-wider w-1/4">Criteria</th>
                        {comparedJobs.map((job) => (
                          <th key={job.id} className="p-3.5 font-bold text-gray-900 border-l border-gray-100 w-1/4">
                            <span className="block truncate text-[10px] text-brand-650 font-bold uppercase">
                              {job.companies?.company_name}
                            </span>
                            <span className="block font-extrabold text-xs truncate mt-0.5" title={job.title}>
                              {job.title}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-semibold text-gray-700">
                      
                      {/* COMPANY info */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Employer</td>
                        {comparedJobs.map((job) => (
                          <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Building2 className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                              <span className="truncate">{job.companies?.company_name}</span>
                              {job.companies?.is_verified && (
                                <span className="text-emerald-600 text-[10px]" title="Verified Recruiter">✓</span>
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>

                      {/* SALARY (HIGHLIGHT HIGHEST) */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Monthly Salary</td>
                        {comparedJobs.map((job) => {
                          const salMax = job.salary_max || job.salary_min || 0;
                          const isHighest = salMax === maxSalary && maxSalary > 0;
                          
                          const salaryText = job.salary_min
                            ? job.salary_max
                              ? `₹${job.salary_min.toLocaleString()} - ₹${job.salary_max.toLocaleString()}`
                              : `₹${job.salary_min.toLocaleString()}+`
                            : "Undisclosed";

                          return (
                            <td 
                              key={job.id} 
                              className={`p-3.5 border-l border-gray-100 ${
                                isHighest 
                                  ? "bg-emerald-50/30 text-emerald-800 font-bold" 
                                  : "text-gray-800"
                              }`}
                            >
                              <div className="flex items-center gap-1">
                                <DollarSign className={`h-3.5 w-3.5 ${isHighest ? "text-emerald-600" : "text-gray-400"}`} />
                                <span>{salaryText}</span>
                                {isHighest && (
                                  <span className="bg-emerald-100 text-emerald-700 text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider shrink-0 ml-1">
                                    Highest
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>

                      {/* LOCATION / NEIGHBORHOOD */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Location</td>
                        {comparedJobs.map((job) => (
                          <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <span className="truncate">
                                {job.locality ? `${job.locality}, ${job.cities?.name}` : job.cities?.name}
                              </span>
                            </div>
                          </td>
                        ))}
                      </tr>

                      {/* WORK TYPE & REMOTE SETTINGS */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Job Type</td>
                        {comparedJobs.map((job) => (
                          <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            <span>{job.job_type === "full_time" ? "Full Time" : "Part Time"}</span>
                            {job.is_remote && (
                              <span className="block text-[10px] text-indigo-700 font-bold mt-0.5">
                                🏠 Work From Home
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>

                      {/* SHIFT preference */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Shift Preference</td>
                        {comparedJobs.map((job) => {
                          const shiftLabel = job.shift_type === "morning"
                            ? "Day / Morning Shift"
                            : job.shift_type === "evening"
                            ? "Evening Shift"
                            : job.shift_type === "night"
                            ? "Night Shift"
                            : "Rotational / Any";
                          return (
                            <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                                <span>{shiftLabel}</span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>

                      {/* EDUCATION level */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Education Required</td>
                        {comparedJobs.map((job) => (
                          <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            <div className="flex items-center gap-1">
                              <GraduationCap className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                              <span className="truncate">{job.education_required || "No minimum education"}</span>
                            </div>
                          </td>
                        ))}
                      </tr>

                      {/* EXPERIENCE RANGE */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Experience Needed</td>
                        {comparedJobs.map((job) => {
                          const expText = job.experience_min === 0
                            ? "Fresher Friendly"
                            : job.experience_max
                            ? `${job.experience_min} - ${job.experience_max} Years`
                            : `${job.experience_min}+ Years`;

                          return (
                            <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                              <span>{expText}</span>
                            </td>
                          );
                        })}
                      </tr>

                      {/* LANGUAGES REQUIRED */}
                      <tr>
                        <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Languages</td>
                        {comparedJobs.map((job) => {
                          const languages = job.languages_required || [];
                          return (
                            <td key={job.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                              <div className="flex items-center gap-1">
                                <Globe className="h-3.5 w-3.5 text-gray-450 shrink-0" />
                                <span className="truncate">
                                  {languages.length > 0 ? languages.join(", ") : "English/Hindi Basic"}
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>

                      {/* Action buttons */}
                      <tr className="bg-gray-50/40">
                        <td className="p-3.5 text-gray-400 font-bold">Actions</td>
                        {comparedJobs.map((job) => (
                          <td key={job.id} className="p-3.5 border-l border-gray-100">
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Link
                                href={`/jobs/${job.slug}`}
                                className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] text-center inline-flex items-center justify-center gap-1 transition-all"
                              >
                                <Eye className="h-3 w-3" />
                                <span>Apply / View</span>
                              </Link>
                              <button
                                onClick={() => handleRemove(job.id)}
                                className="bg-white border border-gray-200 hover:border-red-200 hover:text-red-600 text-gray-500 font-bold py-1.5 px-3 rounded-lg text-[10px] transition-all flex items-center justify-center"
                              >
                                <span>Unsave</span>
                              </button>
                            </div>
                          </td>
                        ))}
                      </tr>

                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
