import React from "react";
import { createClient } from "@/lib/supabase/server";
import { AlertTriangle, TrendingUp, CheckCircle2 } from "lucide-react";

interface SalaryTruthModuleProps {
  jobRole: string;
  city: string;
  offeredMaxSalary: number | null;
}

export default async function SalaryTruthModule({ jobRole, city, offeredMaxSalary }: SalaryTruthModuleProps) {
  const supabase = createClient();

  const { data: indexData } = await supabase
    .from("salary_index")
    .select("*")
    .eq("job_role", jobRole)
    .eq("city", city)
    .single();

  if (!indexData) {
    return null; // No crowd-sourced data yet
  }

  const suspiciousThreshold = indexData.average_salary * 1.4;
  const isSuspicious = offeredMaxSalary && offeredMaxSalary > suspiciousThreshold;

  return (
    <div className={`rounded-3xl p-6 md:p-8 space-y-4 shadow-xs border ${isSuspicious ? "bg-amber-50/50 border-amber-200" : "bg-white border-gray-200/50"}`}>
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className={`h-5 w-5 ${isSuspicious ? "text-amber-600" : "text-brand-600"}`} />
        <h3 className="text-lg font-bold font-display text-gray-900">
          Salary Truth Index™
        </h3>
      </div>
      
      <p className="text-sm text-gray-600 leading-relaxed">
        We crowd-source real salaries from verified {jobRole}s in {city} to protect you from bait-and-switch scams.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100/50">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Average Market Rate</span>
          <span className="text-xl font-black text-gray-900">₹{indexData.average_salary.toLocaleString('en-IN')}</span>
          <span className="text-xs text-gray-500 block mt-0.5">/ month</span>
        </div>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Reported Range</span>
          <span className="text-base font-bold text-gray-800">
            ₹{indexData.min_salary_reported.toLocaleString('en-IN')} - ₹{indexData.max_salary_reported.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Sample Size</span>
          <span className="text-base font-bold text-gray-800">{indexData.sample_size} verified users</span>
        </div>
      </div>

      {isSuspicious ? (
        <div className="mt-4 flex items-start gap-2 bg-amber-100/50 p-4 rounded-2xl border border-amber-200 text-amber-800 text-sm font-semibold">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-600" />
          <p>
            <strong>Caution:</strong> The offered salary (₹{offeredMaxSalary?.toLocaleString('en-IN')}) is unusually high compared to the market average of ₹{indexData.average_salary.toLocaleString('en-IN')}. Verify the employer carefully and do not pay any upfront fees.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-green-700 text-sm font-semibold bg-green-50 p-3 rounded-xl border border-green-100">
          <CheckCircle2 className="h-4 w-4" />
          This salary offer aligns with local market standards.
        </div>
      )}
    </div>
  );
}
