"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Job, ReportReason } from "@/lib/supabase/types";
import { reportJob } from "@/lib/actions/jobs";
import { useToast } from "@/components/ui/toaster";
import { Phone, MessageSquare, AlertTriangle, ShieldCheck, Mail, LogIn, Send } from "lucide-react";

interface JobActionsProps {
  job: Job;
  userSession: boolean;
  seekerId: string | null;
}

export default function JobActions({ job, userSession, seekerId }: JobActionsProps) {
  const { toast } = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [showContact, setShowContact] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Form states for reporting
  const [reason, setReason] = useState<ReportReason>("fake_job");
  const [reportText, setReportText] = useState("");

  // Check if seeker already applied
  useEffect(() => {
    if (seekerId) {
      const checkApplication = async () => {
        const { data } = await supabase
          .from("applications")
          .select("id")
          .eq("job_id", job.id)
          .eq("seeker_id", seekerId)
          .single();

        if (data) setHasApplied(true);
      };
      checkApplication();
    }
  }, [job.id, seekerId, supabase]);

  const handleRevealContact = async () => {
    if (!userSession) {
      toast({
        title: "Registration Required",
        description: "Please log in or register to view recruiter contact details.",
        variant: "destructive",
      });
      router.push(`/login?redirectTo=/jobs/${job.slug}`);
      return;
    }

    try {
      setShowContact(true);
      
      // Auto-track application/interaction when contact details are viewed
      if (seekerId && !hasApplied) {
        const { error } = await supabase
          .from("applications")
          .insert({
            job_id: job.id,
            seeker_id: seekerId,
            status: "applied",
            cover_letter: "Viewed contact details",
          });

        if (!error) {
          setHasApplied(true);
          // Manually update application count locally (visual feedback)
          job.application_count++;
        }
      }
      
      toast({
        title: "Contact Revealed",
        description: "Recruiter phone and messaging details are now active. Call them directly!",
        variant: "success",
      });
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSession || !seekerId) {
      toast({
        title: "Verification Required",
        description: "Please log in to report suspicious job listings.",
        variant: "destructive",
      });
      router.push("/login");
      return;
    }

    if (!reportText.trim()) {
      toast({
        title: "Detail Required",
        description: "Please describe why you think this job is suspicious.",
        variant: "destructive",
      });
      return;
    }

    try {
      setReporting(true);
      await reportJob({
        jobId: job.id,
        seekerId: seekerId,
        reason,
        description: reportText.trim(),
      });

      toast({
        title: "Alert Filed Successfully",
        description: "Thank you. Our moderation team will review this job listing within 1 hour.",
        variant: "success",
      });
      
      setReportModalOpen(false);
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Submission Failed",
        description: err.message || "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setReporting(false);
    }
  };

  const cleanPhone = job.contact_phone ? job.contact_phone.replace(/\D/g, "") : "";
  const cleanWhatsApp = job.contact_whatsapp ? job.contact_whatsapp.replace(/\D/g, "") : "";

  return (
    <>
      <div className="space-y-4">
        {/* Recruiter Details Card */}
        <div className="bg-white border border-gray-200/50 shadow-sm rounded-3xl p-6">
          <h3 className="font-bold text-gray-900 font-display mb-4 text-base">
            How to Apply for this Job
          </h3>

          {!showContact ? (
            <button
              onClick={handleRevealContact}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md shadow-brand-500/10 cursor-pointer transition-all"
            >
              <ShieldCheck className="h-5 w-5 fill-white/10" />
              <span>Reveal Recruiter Contact</span>
            </button>
          ) : (
            <div className="space-y-3.5">
              {/* Call recruiter */}
              {job.contact_phone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="w-full bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200/60 font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>Call Recruiter ({job.contact_phone})</span>
                </a>
              )}

              {/* Whatsapp recruiter */}
              {job.contact_whatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=Hi,%20I%20found%20your%20job%20listing%20"${encodeURIComponent(job.title)}"%20on%20DesiJobs.in%20and%20I%20am%20interested.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-green-50 hover:bg-green-100 text-green-700 border border-green-200/60 font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 fill-green-50/50" />
                  <span>Message on WhatsApp</span>
                </a>
              )}

              {/* Email recruiter */}
              {job.contact_email && (
                <a
                  href={`mailto:${job.contact_email}?subject=Job Application: ${encodeURIComponent(job.title)}`}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Send Email Resume</span>
                </a>
              )}

              {/* No contact pre-filled fallback */}
              {!job.contact_phone && !job.contact_whatsapp && !job.contact_email && (
                <p className="text-sm text-gray-500 text-center py-2">
                  No contact info specified. Recruiter will contact you via your DesiJobs profile registry.
                </p>
              )}
            </div>
          )}

          <div className="mt-5 border-t border-gray-50 pt-4 flex items-center justify-between text-xs text-gray-400 font-medium">
            <span>Security ID: DJ-{job.id.substring(0, 8).toUpperCase()}</span>
            <button
              onClick={() => {
                if (!userSession) {
                  toast({
                    title: "Authentication Required",
                    description: "Please log in to report a job listing.",
                    variant: "destructive",
                  });
                  router.push("/login");
                  return;
                }
                setReportModalOpen(true);
              }}
              className="text-gray-400 hover:text-red-600 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Report this Job
            </button>
          </div>
        </div>
      </div>

      {/* Report Modal Backdrop */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl border border-gray-100 max-w-md w-full shadow-2xl p-6 relative overflow-hidden animate-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold font-display text-gray-900 mb-2 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Report suspicious Job listing
            </h3>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              We take safety extremely seriously. If this employer is asking for registration fees, processing charges, deposit money, or is posting fake job info, let us know immediately.
            </p>

            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reason" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Select Reason
                </label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value as ReportReason)}
                  className="block w-full text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 text-gray-800 bg-white"
                >
                  <option value="fake_job">Fake or Non-existent Job</option>
                  <option value="charge_money">recruiter asks for Money/Fee</option>
                  <option value="suspicious_link">Suspicious external Link / Telegram</option>
                  <option value="incorrect_info">Incorrect Location or Salary info</option>
                  <option value="abusive">Abusive or discriminatory language</option>
                  <option value="other">Other reason</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="description" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Explain Details
                </label>
                <textarea
                  id="description"
                  rows={4}
                  required
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Explain exactly what happened (e.g. 'This recruiter messaged me on WhatsApp asking for ₹200 for registration...')"
                  className="block w-full text-sm p-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 text-gray-800 placeholder-gray-400"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold py-2.5 rounded-xl text-xs transition-colors border border-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reporting}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors disabled:opacity-50"
                >
                  {reporting ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="h-3 w-3" />
                      Submit Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
