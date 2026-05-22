"use client";

import React, { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Printer, Download, FileText, CheckCircle2 } from "lucide-react";

export default function OfferLetterGenerator() {
  const [formData, setFormData] = useState({
    companyName: "Your Company Ltd.",
    companyAddress: "123 Business Hub, MG Road, Bangalore",
    candidateName: "Rohan Kumar",
    candidateAddress: "Flat 4B, Sunrise Apts, Pune",
    jobTitle: "Customer Support Executive",
    joiningDate: "2026-06-01",
    salary: "18,000",
    managerName: "Aditi Sharma",
    managerTitle: "HR Manager",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrint = () => {
    window.print();
  };

  const todayDate = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="flex-1 bg-surface font-sans py-8 print:py-0 print:bg-white">
        <div className="container mx-auto px-4 max-w-7xl print:px-0">
          
          <div className="flex flex-col lg:flex-row gap-8 print:block">
            
            {/* Editor Panel (Hidden during print) */}
            <div className="w-full lg:w-1/3 space-y-6 print:hidden">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="h-6 w-6 text-brand-600" />
                  <h1 className="text-xl font-bold font-display text-gray-900">Offer Generator</h1>
                </div>
                <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                  Generate a professional offer letter instantly. 100% free. No data is saved to our servers — everything stays on your device.
                </p>

                <div className="space-y-4">
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Company Details</h3>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Company Name</label>
                      <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Office Address</label>
                      <input type="text" name="companyAddress" value={formData.companyAddress} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Candidate Details</h3>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Candidate Name</label>
                      <input type="text" name="candidateName" value={formData.candidateName} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Candidate Address</label>
                      <input type="text" name="candidateAddress" value={formData.candidateAddress} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Job Details</h3>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Job Title / Role</label>
                      <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Monthly Salary (₹)</label>
                        <input type="text" name="salary" value={formData.salary} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Joining Date</label>
                        <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Signatory Details</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Manager Name</label>
                        <input type="text" name="managerName" value={formData.managerName} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Manager Title</label>
                        <input type="text" name="managerTitle" value={formData.managerTitle} onChange={handleChange} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <button 
                    onClick={handlePrint}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <Download className="h-5 w-5" />
                    Download as PDF
                  </button>
                  <p className="text-center text-[10px] text-gray-400 mt-2 font-medium">
                    (Select "Save as PDF" in the print dialog)
                  </p>
                </div>
              </div>
            </div>

            {/* Document Preview Panel */}
            <div className="w-full lg:w-2/3 print:w-full">
              {/* The actual A4 Paper component */}
              <div className="bg-white border border-gray-200 shadow-lg mx-auto p-10 sm:p-16 md:p-20 text-gray-800 font-serif max-w-[210mm] min-h-[297mm] print:shadow-none print:border-none print:m-0 print:p-0">
                
                {/* Header */}
                <div className="border-b-2 border-gray-900 pb-6 mb-10 flex justify-between items-end">
                  <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight font-sans uppercase">
                      {formData.companyName || "COMPANY NAME"}
                    </h1>
                    <p className="text-sm text-gray-600 mt-2 font-sans max-w-sm">
                      {formData.companyAddress || "Company Address"}
                    </p>
                  </div>
                  <div className="text-right text-sm font-sans text-gray-500">
                    <p>Date: {todayDate}</p>
                    <p>Ref: OFF/{new Date().getFullYear()}/{(Math.random() * 1000).toFixed(0).padStart(4, '0')}</p>
                  </div>
                </div>

                {/* Body */}
                <div className="space-y-6 leading-relaxed">
                  <div>
                    <p className="font-bold">To,</p>
                    <p className="font-bold">{formData.candidateName || "[Candidate Name]"}</p>
                    <p>{formData.candidateAddress || "[Candidate Address]"}</p>
                  </div>

                  <h2 className="text-lg font-bold underline text-center mt-8 mb-6 font-sans">
                    Subject: Letter of Offer
                  </h2>

                  <p>Dear {formData.candidateName ? formData.candidateName.split(' ')[0] : "[Candidate]"},</p>

                  <p>
                    Following our recent discussions, we are delighted to offer you the position of <strong>{formData.jobTitle || "[Job Title]"}</strong> with {formData.companyName || "[Company Name]"}.
                  </p>

                  <p>
                    Your scheduled date of joining will be <strong>{formData.joiningDate ? new Date(formData.joiningDate).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : "[Date]"}</strong>. Your primary location of work will be our office at the address mentioned above.
                  </p>

                  <p>
                    Your gross monthly remuneration will be <strong>₹{formData.salary || "[Salary]"}</strong>, subject to statutory deductions as per applicable laws. A detailed breakdown of your salary structure will be provided in your formal Appointment Letter on your date of joining.
                  </p>

                  <p>
                    Please note that this offer is contingent upon the successful verification of your educational and professional credentials. You are required to submit the following documents on your joining date:
                  </p>
                  <ul className="list-disc pl-8 space-y-1">
                    <li>Copy of Aadhar Card and PAN Card</li>
                    <li>Proof of educational qualifications</li>
                    <li>Relieving letter from previous employer (if applicable)</li>
                    <li>2 Passport-size photographs</li>
                  </ul>

                  <p>
                    We are excited to welcome you to the team and look forward to a mutually rewarding association. Please sign and return the duplicate copy of this letter as a token of your acceptance.
                  </p>

                  <p className="mt-8 pt-4">Yours sincerely,</p>
                  <div className="pt-8">
                    <p className="font-bold text-gray-900 border-t border-gray-300 inline-block pt-2 pr-12">
                      {formData.managerName || "[Manager Name]"}
                    </p>
                    <p className="text-sm">{formData.managerTitle || "[Manager Title]"}</p>
                    <p className="text-sm">{formData.companyName || "[Company Name]"}</p>
                  </div>

                  {/* Candidate Acceptance Section */}
                  <div className="mt-20 pt-8 border-t border-gray-300">
                    <p className="font-bold mb-12">Acceptance of Offer</p>
                    <div className="flex justify-between items-end">
                      <div className="w-64 border-b border-gray-400 pb-1 text-center text-sm text-gray-500">Signature</div>
                      <div className="w-40 border-b border-gray-400 pb-1 text-center text-sm text-gray-500">Date</div>
                    </div>
                  </div>

                </div>

                {/* Footer Watermark */}
                <div className="mt-20 text-center text-[10px] text-gray-400 font-sans border-t border-gray-200 pt-4 print:block">
                  Generated securely via DesiJobs.in — Free Tools for Indian Employers
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>

      {/* Global Print Styles Injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background-color: white !important; }
          @page { margin: 0; size: A4; }
        }
      `}} />
    </>
  );
}
