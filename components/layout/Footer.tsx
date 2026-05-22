import React from "react";
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const cities = [
    { name: "Mumbai", slug: "mumbai" },
    { name: "Delhi", slug: "delhi" },
    { name: "Bangalore", slug: "bangalore" },
    { name: "Hyderabad", slug: "hyderabad" },
    { name: "Chennai", slug: "chennai" },
    { name: "Kolkata", slug: "kolkata" },
    { name: "Pune", slug: "pune" },
    { name: "Ahmedabad", slug: "ahmedabad" },
    { name: "Gurugram", slug: "gurugram" },
    { name: "Noida", slug: "noida" },
  ];

  const industries = [
    { name: "BPO / Call Centre", slug: "bpo-call-centre" },
    { name: "IT / Software", slug: "it-software" },
    { name: "Banking / Finance", slug: "banking-finance" },
    { name: "Healthcare", slug: "healthcare-hospital" },
    { name: "Education", slug: "education-training" },
    { name: "Retail / E-commerce", slug: "retail-ecommerce" },
    { name: "Logistics", slug: "logistics-supply-chain" },
    { name: "Hospitality", slug: "hospitality-hotels" },
  ];

  const roles = [
    { name: "Customer Care", slug: "customer-care-executive" },
    { name: "Telecaller", slug: "telecaller" },
    { name: "Data Entry Operator", slug: "data-entry-operator" },
    { name: "Sales Executive", slug: "sales-executive" },
    { name: "Back Office Exec", slug: "back-office-executive" },
    { name: "Office Assistant", slug: "office-assistant" },
    { name: "Delivery Boy", slug: "delivery-boy" },
    { name: "Accountant", slug: "accountant" },
  ];

  return (
    <footer className="bg-[#f3f0eb] border-t border-gray-200/50 pt-16 pb-8 mt-auto">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Col 1: Brand details */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="h-8 w-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold font-display shadow-md shadow-brand-500/10">
                DJ
              </span>
              <span className="text-lg font-bold font-display tracking-tight text-gray-900">
                DesiJobs<span className="text-brand-600">.in</span>
              </span>
            </Link>
            <p className="text-xs text-gray-500 leading-relaxed max-w-xs mb-4">
              India's free job portal. Connecting verified employers with blue, grey, and white-collar talent across India.
            </p>
            <div className="text-xs text-gray-400 font-medium">
              Made with ❤️ in India 🇮🇳
            </div>
          </div>

          {/* Col 2: Jobs by City */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 font-display">
              Jobs by City
            </h4>
            <ul className="space-y-2">
              {cities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/jobs/in-${city.slug}`}
                    className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                  >
                    Jobs in {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Jobs by Industry */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 font-display">
              Jobs by Industry
            </h4>
            <ul className="space-y-2">
              {industries.map((ind) => (
                <li key={ind.slug}>
                  <Link
                    href={`/jobs?q=${encodeURIComponent(ind.name)}`}
                    className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                  >
                    {ind.name} Jobs
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Jobs by Role */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 font-display">
              Jobs by Role
            </h4>
            <ul className="space-y-2">
              {roles.map((role) => (
                <li key={role.slug}>
                  <Link
                    href={`/jobs?q=${encodeURIComponent(role.name)}`}
                    className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                  >
                    {role.name} Jobs
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 5: Company links */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 font-display">
              Portal info
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/about"
                  className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                >
                  Career Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-xs text-gray-600 hover:text-brand-600 transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-gray-300/40 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            &copy; {currentYear} DesiJobs.in. All rights reserved. Registered under Indian Commerce Rules.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-brand-600">
            <span>100% Free Portal</span>
            <span className="text-gray-300">|</span>
            <span>No Spam Calls Guaranteed</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
