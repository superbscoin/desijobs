"use client";
import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Application, ApplicationStatus } from "@/lib/supabase/types";
import { useToast } from "@/components/ui/toaster";
import { Users, Phone, Mail, Download, UserCheck, UserX, Calendar, FileSpreadsheet, ArrowLeft, GitCompare } from "lucide-react";
import Link from "next/link";

interface ApplicantsListProps {
  jobTitle: string;
  initialApplicants: any[];
}

export default function ApplicantsList({ jobTitle, initialApplicants }: ApplicantsListProps) {
  const { toast } = useToast();
  const supabase = createClient();

  const [applicants, setApplicants] = useState<any[]>(initialApplicants);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);

  const handleCheckboxToggle = (appId: string) => {
    if (selectedAppIds.includes(appId)) {
      setSelectedAppIds(selectedAppIds.filter(id => id !== appId));
    } else {
      if (selectedAppIds.length >= 3) {
        toast({
          title: "Limit Reached",
          description: "You can compare up to 3 candidates at a time.",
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

      // Update state locally
      setApplicants(
        applicants.map((app) =>
          app.id === applicationId ? { ...app, status: nextStatus } : app
        )
      );

      toast({
        title: "Status Updated",
        description: `Candidate is now marked as "${nextStatus}".`,
        variant: "success",
      });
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

  // Convert applicant list to CSV and trigger browser download
  const handleDownloadCSV = () => {
    if (applicants.length === 0) {
      toast({
        title: "No Data",
        description: "There are no applicants to export.",
        variant: "destructive",
      });
      return;
    }

    // CSV Headers
    const headers = ["Candidate Name", "Email Address", "Phone Number", "Application Status", "Applied Date", "Cover Letter Note"];
    
    // Map rows
    const rows = applicants.map((app) => [
      app.users?.full_name || "N/A",
      app.users?.email || "N/A",
      app.users?.phone || "N/A",
      app.status,
      new Date(app.created_at).toLocaleDateString("en-IN"),
      `"${(app.cover_letter || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Applicants_List_${jobTitle.replace(/[^a-zA-Z0-9]/g, "_")}.csv`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Roster Downloaded! 📄",
      description: "Applicant list CSV file has been saved to your downloads.",
      variant: "success",
    });
  };

  const statusLabels: Record<ApplicationStatus, string> = {
    applied: "Applied",
    viewed: "Viewed Profile",
    shortlisted: "Shortlisted",
    interview_scheduled: "Interview Scheduled",
    selected: "Hired / Selected",
    rejected: "Rejected",
    withdrawn: "Withdrawn",
  };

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
    <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-50 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold font-display text-gray-900">
            Incoming Applicants
          </h2>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">
            Total {applicants.length} applications registered
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Export CSV Spreadsheet</span>
        </button>
      </div>

      {applicants.length > 0 ? (
        <div className="divide-y divide-gray-100 space-y-5">
          {applicants.map((app) => (
            <div key={app.id} className="pt-5 first:pt-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
              
              {/* Checkbox for compare */}
              <div className="pt-1.5 shrink-0 select-none flex items-center">
                <input
                  type="checkbox"
                  checked={selectedAppIds.includes(app.id)}
                  onChange={() => handleCheckboxToggle(app.id)}
                  className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 h-4.5 w-4.5 cursor-pointer text-xs"
                  title="Select to compare"
                />
              </div>

              {/* Candidate Info */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-base text-gray-900 font-display">
                    {app.users?.full_name}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${statusColors[app.status as ApplicationStatus]}`}>
                    {statusLabels[app.status as ApplicationStatus]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500 font-medium">
                  {app.users?.phone && (
                    <a href={`tel:${app.users.phone}`} className="flex items-center gap-1 hover:text-brand-600 transition-colors">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      {app.users.phone}
                    </a>
                  )}
                  {app.users?.email && (
                    <a href={`mailto:${app.users.email}`} className="flex items-center gap-1 hover:text-brand-600 transition-colors">
                      <Mail className="h-3.5 w-3.5 text-gray-400" />
                      {app.users.email}
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                    Applied on {new Date(app.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>

                {app.cover_letter && (
                  <p className="text-xs text-gray-400 leading-relaxed font-normal bg-gray-50 rounded-xl p-3 border border-gray-150/40">
                    &quot;{app.cover_letter}&quot;
                  </p>
                )}
              </div>

              {/* Status Actions */}
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
                {app.status === "applied" && (
                  <button
                    onClick={() => handleStatusChange(app.id, "shortlisted")}
                    disabled={updatingId === app.id}
                    className="flex-1 md:flex-none bg-brand-50 hover:bg-brand-100 border border-brand-200/60 text-brand-700 font-bold py-2 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Shortlist</span>
                  </button>
                )}

                {app.status === "shortlisted" && (
                  <button
                    onClick={() => handleStatusChange(app.id, "selected")}
                    disabled={updatingId === app.id}
                    className="flex-1 md:flex-none bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1 shadow-xs"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Hired / Selected</span>
                  </button>
                )}

                {app.status !== "rejected" && app.status !== "selected" && (
                  <button
                    onClick={() => handleStatusChange(app.id, "rejected")}
                    disabled={updatingId === app.id}
                    className="flex-1 md:flex-none bg-red-50 hover:bg-red-100 border border-red-150 text-red-700 font-bold py-2 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                )}
                
                {updatingId === app.id && (
                  <div className="h-5 w-5 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="h-14 w-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
            👥
          </div>
          <h4 className="font-bold text-gray-900 mb-1">No Applications Yet</h4>
          <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
            Your hiring ad is live. Candidates applying on DesiJobs will appear here in real-time.
          </p>
        </div>
      )}

      {selectedAppIds.length >= 2 && (
        <div className="fixed bottom-6 right-6 z-50 bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xl flex items-center gap-4 animate-in slide-in-from-bottom duration-250">
          <div className="text-xs">
            <span className="font-extrabold text-gray-950 block">{selectedAppIds.length} Candidates Selected</span>
            <span className="text-gray-400 font-semibold mt-0.5">Compare working timelines side-by-side</span>
          </div>
          <Link
            href={`/employer/compare-applicants?jobId=${applicants[0].job_id}&ids=${selectedAppIds.join(",")}`}
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-brand-500/10 cursor-pointer"
          >
            <GitCompare className="h-4 w-4" />
            <span>Compare Selected</span>
          </Link>
        </div>
      )}

    </div>
  );
}
