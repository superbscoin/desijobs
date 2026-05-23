"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toaster";
import { ApplicationStatus } from "@/lib/supabase/types";
import { 
  GitCompare, UserCheck, UserX, Phone, Mail, 
  MapPin, DollarSign, Calendar, GraduationCap, 
  Globe, Briefcase, FileText, ArrowLeft, CheckCircle2,
  Download, Clock, ExternalLink
} from "lucide-react";

interface CompareApplicantsClientProps {
  job: any;
  applications: any[];
  preselectedIds: string[];
}

export default function CompareApplicantsClient({ job, applications, preselectedIds }: CompareApplicantsClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const [selectedAppIds, setSelectedAppIds] = useState<string[]>(() => {
    // Pre-select applications based on query parameters, limited to 3
    const ids = applications
      .filter((app) => preselectedIds.includes(app.id))
      .map((app) => app.id);
    return ids.slice(0, 3);
  });

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleCheckboxToggle = (appId: string) => {
    if (selectedAppIds.includes(appId)) {
      setSelectedAppIds(selectedAppIds.filter(id => id !== appId));
    } else {
      if (selectedAppIds.length >= 3) {
        toast({
          title: "Limit Reached",
          description: "You can compare up to 3 candidates at the same time.",
          variant: "destructive"
        });
        return;
      }
      setSelectedAppIds([...selectedAppIds, appId]);
    }
  };

  const handleStatusChange = async (applicationId: string, nextStatus: ApplicationStatus) => {
    try {
      setUpdatingId(applicationId);

      const { error } = await supabase
        .from("applications")
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq("id", applicationId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Candidate status is now "${nextStatus}".`,
        variant: "success",
      });

      router.refresh();
    } catch (err: any) {
      toast({
        title: "Update Failed",
        description: err.message || "Failed to update candidate status.",
        variant: "destructive",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const comparedApps = applications.filter((app) => selectedAppIds.includes(app.id));

  const statusColors: Record<ApplicationStatus, string> = {
    applied: "bg-blue-50 text-blue-700 border-blue-100",
    viewed: "bg-gray-50 text-gray-700 border-gray-150",
    shortlisted: "bg-amber-50 text-amber-700 border-amber-100",
    interview_scheduled: "bg-purple-50 text-purple-700 border-purple-100",
    selected: "bg-green-50 text-green-700 border-green-100",
    rejected: "bg-red-50 text-red-700 border-red-100",
    withdrawn: "bg-gray-50 text-gray-400 border-gray-100",
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Back to Applicants Roster */}
      <div>
        <Link
          href={`/employer/applicants/${job.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-bold hover:text-brand-600 transition-colors bg-white border border-gray-200/40 rounded-xl px-4 py-2 shadow-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Applicants Roster</span>
        </Link>
      </div>

      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-gray-900 tracking-tight flex items-center gap-2">
            <GitCompare className="h-7 w-7 text-brand-600" />
            <span>Compare Candidates Side-by-Side</span>
          </h1>
          <p className="text-sm text-gray-500 font-semibold mt-1">
            Compare candidate working histories, expected salaries, education, and verify uploaded experience letters for: <span className="text-gray-800 font-bold">{job.title}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* CANDIDATES CHECKLIST PANEL */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
            Select Applicants ({selectedAppIds.length}/3 selected)
          </h2>

          {applications.length === 0 ? (
            <div className="bg-white border border-gray-200 p-8 rounded-3xl text-center text-gray-500">
              No applicants available to compare.
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {applications.map((app) => {
                const isChecked = selectedAppIds.includes(app.id);
                const seekerProfile = app.users?.seeker_profiles;

                return (
                  <div
                    key={app.id}
                    onClick={() => handleCheckboxToggle(app.id)}
                    className={`bg-white border rounded-2xl p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none ${
                      isChecked
                        ? "border-brand-600 ring-2 ring-brand-100 shadow-sm"
                        : "border-gray-200/80 hover:border-brand-200"
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      <div className={`h-5 w-5 rounded-lg border-2 transition-colors flex items-center justify-center ${
                        isChecked
                          ? "bg-brand-600 border-brand-600 text-white"
                          : "border-gray-300 bg-white"
                      }`}>
                        {isChecked && <CheckCircle2 className="h-4.5 w-4.5 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="font-extrabold text-sm text-gray-900 truncate">
                          {app.users?.full_name}
                        </h4>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold border shrink-0 ${statusColors[app.status as ApplicationStatus]}`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-semibold truncate mt-0.5">
                        {seekerProfile?.education_level || "No Education listed"} &bull; {seekerProfile?.experience_years || 0} yrs exp
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* COMPARISON MATRIX PANEL */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
            Comparison Matrix
          </h2>

          {comparedApps.length < 2 ? (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl p-12 text-center text-gray-500">
              <GitCompare className="h-9 w-9 text-gray-350 mx-auto mb-3" />
              <h4 className="font-bold text-gray-800 text-sm mb-1">Select at least 2 applicants</h4>
              <p className="text-[11px] text-gray-400 max-w-sm mx-auto leading-relaxed">
                Check the boxes next to applicants on the left side to compare their working experience timeline, expected salary expectations, education, and check experience letters side-by-side.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="p-3.5 font-bold text-gray-400 uppercase tracking-wider w-1/4">Criteria</th>
                      {comparedApps.map((app) => (
                        <th key={app.id} className="p-3.5 font-bold text-gray-900 border-l border-gray-100 w-1/4">
                          <span className="block font-extrabold text-sm truncate">
                            {app.users?.full_name}
                          </span>
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold border mt-1 ${statusColors[app.status as ApplicationStatus]}`}>
                            {app.status}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-semibold text-gray-700">
                    
                    {/* Basic details */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Contact Details</td>
                      {comparedApps.map((app) => (
                        <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800 space-y-1.5">
                          {app.users?.phone && (
                            <a href={`tel:${app.users.phone}`} className="flex items-center gap-1 hover:text-brand-600 transition-colors">
                              <Phone className="h-3.5 w-3.5 text-gray-400" />
                              <span>{app.users.phone}</span>
                            </a>
                          )}
                          {app.users?.email && (
                            <a href={`mailto:${app.users.email}`} className="flex items-center gap-1 hover:text-brand-600 transition-colors">
                              <Mail className="h-3.5 w-3.5 text-gray-400 text-xs shrink-0" />
                              <span className="truncate max-w-[120px] block">{app.users.email}</span>
                            </a>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Target location */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Preferences</td>
                      {comparedApps.map((app) => {
                        const profile = app.users?.seeker_profiles;
                        return (
                          <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800 space-y-1">
                            <span className="block">Type: {profile?.preferred_job_type?.replace("_", " ") || "Full Time"}</span>
                            {profile?.is_open_to_remote && (
                              <span className="text-[10px] text-indigo-700 font-bold block">🏠 Open to remote</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Expected Salary */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Expected Salary</td>
                      {comparedApps.map((app) => {
                        const profile = app.users?.seeker_profiles;
                        const salary = profile?.expected_salary_min;
                        return (
                          <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3.5 w-3.5 text-gray-400" />
                              <span>{salary ? `₹${salary.toLocaleString()}/month` : "Not specified"}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    {/* Education */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Education</td>
                      {comparedApps.map((app) => (
                        <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                          <div className="flex items-center gap-1">
                            <GraduationCap className="h-3.5 w-3.5 text-gray-450" />
                            <span>{app.users?.seeker_profiles?.education_level || "Not specified"}</span>
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* WORKING TIMELINE (CHRONOLOGICAL HISTORY) */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Work Experience Timeline</td>
                      {comparedApps.map((app) => {
                        const experiences = app.users?.seeker_profiles?.seeker_experience || [];
                        return (
                          <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800 align-top">
                            {experiences.length === 0 ? (
                              <span className="text-gray-400 italic">Fresher / No listed work history</span>
                            ) : (
                              <div className="space-y-4">
                                {experiences.map((exp: any, i: number) => (
                                  <div key={exp.id || i} className="border-l-2 border-brand-200 pl-3.5 py-0.5 space-y-1 relative">
                                    <div className="absolute h-2 w-2 rounded-full bg-brand-400 -left-[5px] top-1.5"></div>
                                    <h5 className="font-extrabold text-xs text-gray-900 leading-snug">
                                      {exp.job_title}
                                    </h5>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase">
                                      {exp.company_name}
                                    </p>
                                    
                                    <div className="text-[10px] text-gray-400 flex flex-wrap gap-x-2 font-medium">
                                      <span>
                                        {exp.start_month}/{exp.start_year} - {exp.is_current ? "Present" : `${exp.end_month || ""}/${exp.end_year || ""}`}
                                      </span>
                                      {exp.salary && (
                                        <span className="text-emerald-700 font-bold">
                                          &bull; ₹{exp.salary.toLocaleString()}/mo
                                        </span>
                                      )}
                                    </div>

                                    {exp.certificate_url && (
                                      <a
                                        href={exp.certificate_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[9px] text-brand-650 hover:underline font-extrabold pt-1"
                                      >
                                        <Download className="h-2.5 w-2.5" />
                                        <span>Download Certificate</span>
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Resume download */}
                    <tr>
                      <td className="p-3.5 text-gray-400 font-bold bg-gray-50/20">Uploaded Resume</td>
                      {comparedApps.map((app) => {
                        const profile = app.users?.seeker_profiles;
                        return (
                          <td key={app.id} className="p-3.5 border-l border-gray-100 text-gray-800">
                            {profile?.resume_url ? (
                              <a
                                href={profile.resume_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-brand-700 hover:text-brand-900 bg-brand-50 border border-brand-100 px-2 py-1 rounded-lg"
                              >
                                <FileText className="h-3 w-3" />
                                <span className="truncate max-w-[100px]">{profile.resume_filename || "View Resume"}</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            ) : (
                              <span className="text-gray-400 italic">No resume uploaded</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Actions */}
                    <tr className="bg-gray-50/40">
                      <td className="p-3.5 text-gray-400 font-bold">Hiring Action</td>
                      {comparedApps.map((app) => (
                        <td key={app.id} className="p-3.5 border-l border-gray-100">
                          <div className="flex flex-col gap-2">
                            {app.status === "applied" && (
                              <button
                                onClick={() => handleStatusChange(app.id, "shortlisted")}
                                disabled={updatingId === app.id}
                                className="bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-750 font-bold py-1.5 px-3 rounded-lg text-[10px] flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <UserCheck className="h-3 w-3" />
                                <span>Shortlist</span>
                              </button>
                            )}

                            {app.status === "shortlisted" && (
                              <button
                                onClick={() => handleStatusChange(app.id, "selected")}
                                disabled={updatingId === app.id}
                                className="bg-green-600 hover:bg-green-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Hire Candidate</span>
                              </button>
                            )}

                            {app.status !== "rejected" && app.status !== "selected" && (
                              <button
                                onClick={() => handleStatusChange(app.id, "rejected")}
                                disabled={updatingId === app.id}
                                className="bg-white border border-gray-200 hover:border-red-200 hover:text-red-600 text-gray-500 font-bold py-1.5 px-3 rounded-lg text-[10px] flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <UserX className="h-3 w-3" />
                                <span>Reject</span>
                              </button>
                            )}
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
    </div>
  );
}
