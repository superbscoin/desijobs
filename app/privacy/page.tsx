import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Privacy Policy | DesiJobs.in",
  description: "Read the privacy practices and candidate security policy of DesiJobs.in. Understand how we protect your personal numbers, email ids, and resumes.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <div className="bg-white border border-gray-150 rounded-3xl p-6 sm:p-8 md:p-10 shadow-xs">
          
          <div className="border-b border-gray-50 pb-4 mb-6">
            <span className="text-[10px] font-bold text-brand-650 uppercase tracking-wider">Legal Compliance</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-display mt-1">Privacy Policy</h1>
            <p className="text-xs text-gray-400 font-bold mt-1">Effective Date: May 22, 2026</p>
          </div>

          <div className="prose prose-sm text-gray-800 space-y-5 text-xs font-semibold leading-relaxed text-left">
            <p>
              At DesiJobs.in (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), we are committed to safeguarding the privacy of our job seekers (&quot;Seekers&quot;) and recruiters (&quot;Employers&quot;). This Privacy Policy explains how we collect, store, share, and protect your information.
            </p>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              1. Information We Collect
            </h3>
            <p>
              To keep our portal lightning-fast and highly secure, we collect only minimal, essential parameters:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Account Credentials:</strong> Email, phone numbers, or third-party auth tokens (Google Auth, SMS OTP details) used during login.
              </li>
              <li>
                <strong>Job Seeker Profiles:</strong> Full name, target city, highest education level, work experience, notice period, CV document uploads, and lists of core skills.
              </li>
              <li>
                <strong>Recruiter / Company profiles:</strong> Business name, size, GSTIN (optional for boost verification), target locations, and recruiter contact details.
              </li>
              <li>
                <strong>Usage Metrics:</strong> Anonymous telemetry, active page views, and click records to audit and secure against automated spam bots.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              2. Strict Seeker Contact Security Policy
            </h3>
            <p>
              To protect Indian workers from telemarketing, spam, or scams, **we enforce a strict double-blind contact release scheme**:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Your mobile phone, WhatsApp number, and email addresses are **never** shown publicly to casual web visitors.
              </li>
              <li>
                They are **only** accessible to verified Employers whose listings you have explicitly applied to.
              </li>
              <li>
                Employers verified with GSTIN or strict audit clearance are allowed list access, but any unsolicited calls or promotional pitches result in instant account ban.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              3. Recruiter Verification Audit
            </h3>
            <p>
              Employers acknowledge that all contact details (WhatsApp, phone, email) submitted during job creation are validated by our coordinators.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                If our safety filters flag keywords relating to placement fees, upfront security charges, or suspicious external payment links, the post goes under manual audit review.
              </li>
              <li>
                We actively cooperate with CyberCell India and other cyber police authorities. In case of verified scam listings, all metadata, logged IP addresses, and recruiter phone numbers will be handed over to legal authorities.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              4. Data Deletion (Right to be Forgotten)
            </h3>
            <p>
              You have complete control over your data. At any time, you can edit your profile or permanently delete your account directly from your dashboard. Upon deletion request, all personal contact information, resumes, and profile metrics are permanently purged from our active Supabase databases within 24 hours.
            </p>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              5. Contact Us
            </h3>
            <p>
              If you have any questions regarding this Privacy Policy, cookie settings, or data deletion, contact us at **privacy@desijobs.in**.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
