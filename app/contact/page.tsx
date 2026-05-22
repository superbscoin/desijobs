import React from "react";
import { Mail, Phone, MessageSquare, ShieldCheck, MapPin } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactForm from "@/components/contact/ContactForm";

export const metadata = {
  title: "Contact Us & WhatsApp Helpline | DesiJobs.in",
  description: "Get in touch with the DesiJobs support team. Access our direct WhatsApp helpline for recruiter verification, job report requests, or assistance.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
            💬 24/7 Rapid Helpdesk
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 font-display tracking-tight">
            How can we help you today?
          </h1>
          <p className="mt-2 text-sm text-gray-500 font-medium leading-relaxed">
            Have questions about posting a job, claiming a profile, or reporting suspicious activity? Our Indian support desk is online to assist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* WhatsApp Card */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-6 text-center shadow-xs flex flex-col justify-between items-center">
            <div className="h-12 w-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl mb-4 shadow-sm shadow-emerald-500/20">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 font-display text-sm mb-1">WhatsApp Helpline</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-semibold mb-4">
                Instantly connect with us on WhatsApp to verify your recruiter listing.
              </p>
            </div>
            <a
              href="https://wa.me/919876543210?text=Hello%20DesiJobs%20Support%2C%20I%20need%20help%20with%20my%20account."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-xl text-[10px] uppercase tracking-wider shadow-xs transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>

          {/* Email Card */}
          <div className="bg-white border border-gray-150 rounded-3xl p-6 text-center shadow-xs flex flex-col justify-between items-center">
            <div className="h-12 w-12 bg-brand-600 text-white rounded-2xl flex items-center justify-center text-xl mb-4 shadow-sm shadow-brand-500/20">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 font-display text-sm mb-1">Email Support</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-semibold mb-4">
                Drop us an email for partnership requests, API queries, or general support.
              </p>
            </div>
            <a
              href="mailto:support@desijobs.in"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-5 rounded-xl text-[10px] uppercase tracking-wider shadow-xs transition-colors"
            >
              Email support@desijobs.in
            </a>
          </div>

          {/* Fraud Hotline Card */}
          <div className="bg-red-50/50 border border-red-100 rounded-3xl p-6 text-center shadow-xs flex flex-col justify-between items-center">
            <div className="h-12 w-12 bg-red-600 text-white rounded-2xl flex items-center justify-center text-xl mb-4 shadow-sm shadow-red-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 font-display text-sm mb-1">Report Scam / Fraud</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-semibold mb-4">
                Did an employer ask you for money? File an anonymous immediate suspension report.
              </p>
            </div>
            <a
              href="mailto:abuse@desijobs.in?subject=Report%20Employer%20Fraud&body=Job%20Title%3A%0AEmployer%20Name%3A%0APhone%20Number%3A%0ADescription%20of%20scam%3A"
              className="bg-red-655 hover:bg-red-700 text-white font-bold py-2.5 px-5 rounded-xl text-[10px] uppercase tracking-wider shadow-xs transition-colors"
            >
              Report Fraud Instantly
            </a>
          </div>
        </div>

        {/* Contact Form Section */}
        <div className="bg-white border border-gray-150 rounded-3xl p-8 max-w-2xl mx-auto shadow-xs">
          <h2 className="text-xl font-bold font-display text-gray-900 mb-2">Send us a Direct Message</h2>
          <p className="text-xs text-gray-500 font-medium mb-6">
            Fill in your details below and our team will get back to you by email/phone within 2 hours.
          </p>

          <ContactForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
