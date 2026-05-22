"use client";
import React, { useState } from "react";
import { moderateJob, verifyCompany } from "@/lib/actions/admin";
import { useToast } from "@/components/ui/toaster";
import { useRouter } from "next/navigation";
import { 
  AlertTriangle, ShieldAlert, CheckCircle, 
  XOctagon, Building, Users, Calendar, 
  Briefcase, Eye, FileText, ArrowUpRight, ShieldCheck,
  ExternalLink
} from "lucide-react";
import Link from "next/link";

interface AdminDashboardClientProps {
  initialPendingJobs: any[];
  initialRequests: any[];
  allReports: any[];
  allCompaniesCount: number;
  allEmployersCount: number;
  totalViews: number;
  totalApplications: number;
  totalJobsCount: number;
  suspendedCount: number;
}

export default function AdminDashboardClient({
  initialPendingJobs,
  initialRequests,
  allReports,
  allCompaniesCount,
  allEmployersCount,
  totalViews,
  totalApplications,
  totalJobsCount,
  suspendedCount,
}: AdminDashboardClientProps) {
  const { toast } = useToast();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"moderation" | "companies" | "reports" | "stats">("moderation");
  const [pendingJobs, setPendingJobs] = useState<any[]>(initialPendingJobs);
  const [requests, setRequests] = useState<any[]>(initialRequests);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Moderation state
  const [suspensionReason, setSuspensionReason] = useState("");
  const [activeSuspensionId, setActiveSuspensionId] = useState<string | null>(null);

  const handleApproveJob = async (jobId: string) => {
    try {
      setLoadingId(jobId);
      await moderateJob(jobId, "active");
      setPendingJobs(pendingJobs.filter((job) => job.id !== jobId));
      toast({
        title: "Listing Approved! 📢",
        description: "Hiring ad is now active, indexed, and live on the portal feed.",
        variant: "success",
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Action failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoadingId(null);
    }
  };

  const handleSuspendJobSubmit = async (jobId: string) => {
    if (!suspensionReason.trim()) {
      toast({
        title: "Reason Required",
        description: "Please specify why this job listing is suspended.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoadingId(jobId);
      await moderateJob(jobId, "suspended", suspensionReason.trim());
      setPendingJobs(pendingJobs.filter((job) => job.id !== jobId));
      setActiveSuspensionId(null);
      setSuspensionReason("");
      toast({
        title: "Hiring Ad Suspended ⚠️",
        description: "The listing is paused and warning notice emails have been dispatched.",
        variant: "success",
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Action failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoadingId(null);
    }
  };

  const handleVerifyCompany = async (companyId: string) => {
    try {
      setLoadingId(companyId);
      await verifyCompany(companyId, true);
      setRequests(requests.filter((req) => req.id !== companyId));
      toast({
        title: "Company Profile Verified! 🏢✓",
        description: "Verified status flag and badge successfully added.",
        variant: "success",
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Action failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoadingId(null);
    }
  };

  const reportReasons: Record<string, string> = {
    fake_job: "Fake / Ghost Job Profile",
    charge_money: "Recruiter Asking for Fees / Security Deposit",
    suspicious_link: "Suspicious Telegram/WhatsApp redirection links",
    abusive: "Unprofessional/Abusive Content",
    incorrect_info: "Misleading Salary or Information",
    other: "Other Policy Violations",
  };

  return (
    <div className="space-y-6">
      
      {/* Sub tabs navigation */}
      <div className="flex border-b border-gray-200 gap-4 mb-6 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab("moderation")}
          className={`pb-3 font-bold text-xs shrink-0 transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === "moderation"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <span>Hiring Audit Queue ({pendingJobs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("companies")}
          className={`pb-3 font-bold text-xs shrink-0 transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === "companies"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <Building className="h-4 w-4" />
          <span>Company Verifications ({requests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={`pb-3 font-bold text-xs shrink-0 transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === "reports"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Candidate Reports ({allReports.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("stats")}
          className={`pb-3 font-bold text-xs shrink-0 transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === "stats"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Operator System Statistics</span>
        </button>
      </div>

      {/* 1. Moderation Tab */}
      {activeTab === "moderation" && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-100 rounded-3xl p-5 text-amber-800 text-xs font-semibold leading-relaxed">
            📢 <strong>Hiring Scam Audit Rule:</strong> Jobs posted containing terms like <em>&quot;security deposit&quot;, &quot;registration charge&quot;, &quot;whatsapp pay&quot;,</em> or jobs getting reported 3+ times are automatically suspended. Operators must review them here before reactivating.
          </div>

          {pendingJobs.length > 0 ? (
            <div className="space-y-5">
              {pendingJobs.map((job) => (
                <div 
                  key={job.id} 
                  className={`bg-white border rounded-3xl p-6 shadow-xs flex flex-col lg:flex-row justify-between items-start gap-6 transition-all ${
                    job.status === "suspended" ? "border-red-200 bg-red-50/10" : "border-amber-200"
                  }`}
                >
                  <div className="flex-1 min-w-0 space-y-3">
                    {/* Header */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-amber-100 border border-amber-200 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-lg">
                        Reports Count: {job.reports_count}
                      </span>
                      <span className="text-xs text-gray-400 font-bold">
                        &bull; Posted by: {job.companies?.company_name}
                      </span>
                      {job.status === "suspended" && (
                        <span className="bg-red-50 border border-red-100 text-red-600 text-[8px] font-bold px-1.5 rounded-md">
                          Suspended Listing
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-base text-gray-900 leading-snug font-display flex items-center gap-1">
                        <span>{job.title}</span>
                        <Link href={`/jobs/${job.slug}`} target="_blank" className="text-gray-400 hover:text-brand-600">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">Job ID: {job.id}</p>
                    </div>

                    {/* Job Details Preview */}
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-150/40 text-xs text-gray-600 space-y-2 max-h-[150px] overflow-y-auto">
                      <p className="font-semibold text-gray-700">Salary: ₹{job.salary_min || 0} - ₹{job.salary_max || "N/A"} &bull; Location: {job.locality || ""}, {job.cities?.name}</p>
                      <p className="leading-relaxed whitespace-pre-wrap">{job.description}</p>
                    </div>

                    {job.suspension_reason && (
                      <div className="bg-red-50 text-red-700 border border-red-100 p-3 rounded-xl text-[11px] font-medium leading-relaxed">
                        <strong>Reason Flagged:</strong> {job.suspension_reason}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex flex-col gap-2 w-full lg:w-48 justify-end">
                    <button
                      onClick={() => handleApproveJob(job.id)}
                      disabled={loadingId === job.id}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1 w-full shadow-xs cursor-pointer"
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>Approve (Go Live)</span>
                    </button>

                    {activeSuspensionId !== job.id ? (
                      <button
                        onClick={() => setActiveSuspensionId(job.id)}
                        disabled={loadingId === job.id}
                        className="bg-red-50 hover:bg-red-100 border border-red-150 text-red-700 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1 w-full cursor-pointer"
                      >
                        <XOctagon className="h-4 w-4" />
                        <span>Suspend / Flag</span>
                      </button>
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3 space-y-2 animate-in slide-in-from-top-2">
                        <textarea
                          rows={2}
                          value={suspensionReason}
                          onChange={(e) => setSuspensionReason(e.target.value)}
                          placeholder="Reason for suspension..."
                          className="block w-full p-2 border border-gray-200 rounded-lg text-[10px] text-gray-800 font-semibold"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSuspendJobSubmit(job.id)}
                            className="bg-red-600 text-white py-1 px-2 rounded-lg text-[9px] font-bold flex-1"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => {
                              setActiveSuspensionId(null);
                              setSuspensionReason("");
                            }}
                            className="bg-gray-200 text-gray-700 py-1 px-2 rounded-lg text-[9px] font-bold flex-1"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl">
              <span className="text-4xl">🎉</span>
              <h4 className="font-extrabold text-gray-800 mt-2 font-display">Audit Queue Clear!</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed mt-1">
                There are no job postings currently flagged under scam warnings or pending manual operator verification.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. Company Verification Tab */}
      {activeTab === "companies" && (
        <div className="space-y-6">
          <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-5 text-indigo-800 text-xs font-semibold leading-relaxed">
            🏢 <strong>Employer Trust Badges:</strong> Verify recruiter registrations by validating corporate GSTIN credentials below. Verified employers stand out with green tick trust seals on all active hiring cards!
          </div>

          {requests.length > 0 ? (
            <div className="space-y-4">
              {requests.map((comp) => (
                <div key={comp.id} className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-base text-gray-900 leading-snug font-display">{comp.company_name}</h4>
                      {comp.website && (
                        <a href={comp.website} target="_blank" className="text-gray-400 hover:text-indigo-600">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-semibold">
                      <span className="bg-indigo-100 border border-indigo-200 text-indigo-800 text-[10px] font-mono px-2 py-0.5 rounded-md">
                        GSTIN: {comp.gstin}
                      </span>
                      <span>&bull;</span>
                      <span>Location: {comp.cities?.name || "City Pending"}</span>
                      <span>&bull;</span>
                      <span>Employer ID: {comp.id}</span>
                    </div>
                  </div>

                  <div className="shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => handleVerifyCompany(comp.id)}
                      disabled={loadingId === comp.id}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 w-full shadow-sm cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Verify Corporate Business</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl">
              <span className="text-4xl">🏢</span>
              <h4 className="font-extrabold text-gray-800 mt-2 font-display">No Verification Pending</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed mt-1">
                There are no recruiter profiles awaiting manual business identification verify checks.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. Reports Log Tab */}
      {activeTab === "reports" && (
        <div className="space-y-4">
          {allReports.length > 0 ? (
            <div className="bg-white border border-gray-200/50 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Report Details</th>
                      <th className="p-4">Listing Target</th>
                      <th className="p-4">Category Reason</th>
                      <th className="p-4">Candidate ID</th>
                      <th className="p-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-semibold text-gray-700">
                    {allReports.map((rep) => (
                      <tr key={rep.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4 font-normal text-gray-500 max-w-xs truncate leading-relaxed">
                          &quot;{rep.description || "No text summary provided"}&quot;
                        </td>
                        <td className="p-4 font-bold text-gray-900 font-display">
                          {rep.jobs ? (
                            <Link href={`/jobs/${rep.jobs.id}`} className="hover:text-brand-600 flex items-center gap-0.5">
                              <span>{rep.jobs.title}</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          ) : (
                            <span className="text-gray-400 italic">Deleted Job Ad</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className="bg-red-50 text-red-700 border border-red-100 rounded-lg px-2 py-0.5 text-[9px] font-bold">
                            {reportReasons[rep.reason] || rep.reason}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-[10px] text-gray-400">{rep.seeker_id.substring(0, 8)}...</td>
                        <td className="p-4 text-gray-400">{new Date(rep.created_at).toLocaleDateString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl">
              <span className="text-4xl">🛡️</span>
              <h4 className="font-extrabold text-gray-800 mt-2 font-display">Zero Scam Reports</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed mt-1">
                Candidate safety is optimal. DesiJobs portal hasn&apos;t registered any scam reports recently.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 4. Statistics Tab */}
      {activeTab === "stats" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 font-display text-sm border-b border-gray-50 pb-2">Hiring Activity Audit</h4>
            
            <div className="space-y-3.5 text-xs text-gray-500 font-semibold">
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Total Job Listings Posted</span>
                <span className="text-gray-800">{totalJobsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Active Live Ads</span>
                <span className="text-emerald-600">{totalJobsCount - pendingJobs.length - suspendedCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Suspended Ads (Blocked Scams)</span>
                <span className="text-red-600">{suspendedCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Under Moderation Audit</span>
                <span className="text-amber-500">{pendingJobs.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 font-display text-sm border-b border-gray-50 pb-2">Portal Traffic & Match Ratios</h4>
            
            <div className="space-y-3.5 text-xs text-gray-500 font-semibold">
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Total Aggregate Ad Hits (Views)</span>
                <span className="text-indigo-600">{totalViews}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Total Submitted Applications</span>
                <span className="text-gray-800">{totalApplications}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Average Conversion Rate</span>
                <span className="text-teal-600 font-bold">
                  {totalViews > 0 ? ((totalApplications / totalViews) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-normal">Corporate Hiring Accounts</span>
                <span className="text-gray-800">{allEmployersCount} registered recruiters</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
