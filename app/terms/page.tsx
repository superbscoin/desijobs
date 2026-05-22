import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Terms of Service | DesiJobs.in",
  description: "Read the user agreement and employer hiring terms of DesiJobs.in. Strict anti-fraud rules, free forever job listings, and recruiter audit agreements.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <div className="bg-white border border-gray-150 rounded-3xl p-6 sm:p-8 md:p-10 shadow-xs">
          
          <div className="border-b border-gray-50 pb-4 mb-6">
            <span className="text-[10px] font-bold text-brand-650 uppercase tracking-wider">User Agreement</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-display mt-1">Terms of Service</h1>
            <p className="text-xs text-gray-400 font-bold mt-1">Last Updated: May 22, 2026</p>
          </div>

          <div className="prose prose-sm text-gray-800 space-y-5 text-xs font-semibold leading-relaxed text-left">
            <p>
              Welcome to DesiJobs.in. By accessing or using our job portal, website services, or mobile applications, you agree to comply with and be bound by the following Terms of Service. If you do not agree, please do not use our services.
            </p>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              1. 100% Free Forever Promise
            </h3>
            <p>
              DesiJobs.in is built as a non-commercial, open-source initiative to help millions of Indian youth find direct, verified blue-collar and entry-level jobs.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                **Job Seekers** will never have to pay a single rupee for creating accounts, search filters, resume submissions, or contact unlocks.
              </li>
              <li>
                **Employers / Recruiters** can list vacancies, add screening parameters, view applicants, and connect with them for ₹0 with absolutely zero hidden paywalls.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              2. Strict &quot;No Candidate Fees&quot; Policy
            </h3>
            <p>
              We enforce a **zero-tolerance policy** against job posting fraud:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Employers are strictly prohibited from charging candidates any form of fees, deposits, training charges, documentation costs, or laptop security bag fees.
              </li>
              <li>
                Any listing requesting candidates to make a payment or purchase courseware is immediately deleted upon detection or seeker report.
              </li>
              <li>
                The employer account, phone number, company profile, and associated IP addresses will be **permanently suspended** from our portal.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              3. CyberCell India &amp; Fraud Penalties
            </h3>
            <p>
              We actively audit recruiter behavior and log device information for security purposes.
            </p>
            <p>
              **Important Legal Notice:** Attempting to defraud young Indian job seekers on our platform is a punishable criminal offense under the Information Technology (IT) Act of India. If an Employer is verified as a scam placement agency or fraudster:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                We will cooperate fully with the Cyber Crime Cell of India (CyberCell).
              </li>
              <li>
                We will share all logs, phone numbers, registered GSTIN profiles, device fingerprints, and location data to facilitate automated legal prosecution.
              </li>
            </ul>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              4. Disclaimer of Liability
            </h3>
            <p>
              While we run advanced ML keyword screening filters and manually review posts, DesiJobs.in does not act as an employer, placement agency, or legal counterparty. We are a direct connecting directory. Seekers are advised to verify the physical existence of the office and never pay any money prior to official employment contracts.
            </p>

            <h3 className="text-sm font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
              5. Modification of Terms
            </h3>
            <p>
              We reserve the right to modify these terms at any time to combat evolving online recruitment threats. Continued use of the platform constitutes agreement to the updated Terms of Service.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
