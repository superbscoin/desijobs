"use client";

import React, { useState } from "react";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    alert("Thank you! Your message has been sent to our community coordinators. We will contact you shortly.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-gray-650 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Ramesh Kumar"
            className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 bg-white text-gray-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-650 mb-1.5">Mobile Number</label>
          <input
            type="tel"
            required
            placeholder="e.g. +91 9876543210"
            className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 bg-white text-gray-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-650 mb-1.5">Email Address</label>
        <input
          type="email"
          required
          placeholder="e.g. ramesh@gmail.com"
          className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 bg-white text-gray-900"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-650 mb-1.5">Subject / Query Type</label>
        <select className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 bg-white text-gray-900">
          <option value="verify">Recruiter Account Verification (₹0)</option>
          <option value="report">Report a Job Post Scam / Fraud</option>
          <option value="seeker">Help finding a Blue-Collar job</option>
          <option value="partner">Partnership or Donation enquiry</option>
          <option value="other">Other queries</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-650 mb-1.5">Your Message</label>
        <textarea
          rows={4}
          required
          placeholder="Write your query details here. Be specific..."
          className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 bg-white text-gray-900"
        ></textarea>
      </div>

      <button
        type="submit"
        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-6 rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
      >
        {submitted ? "Message Sent!" : "Send Support Message"}
      </button>
    </form>
  );
}
