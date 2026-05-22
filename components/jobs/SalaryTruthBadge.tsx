"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

interface SalaryTruthBadgeProps {
  jobRole: string;
  city: string;
  offeredMaxSalary: number | null;
}

export default function SalaryTruthBadge({ jobRole, city, offeredMaxSalary }: SalaryTruthBadgeProps) {
  const [indexData, setIndexData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!offeredMaxSalary || !jobRole || !city) {
      setLoading(false);
      return;
    }

    const fetchTruthIndex = async () => {
      try {
        const { data } = await supabase
          .from("salary_index")
          .select("*")
          .eq("job_role", jobRole)
          .eq("city", city)
          .single();

        if (data) {
          setIndexData(data);
        }
      } catch (err) {
        // Silently fail if no index data exists
      } finally {
        setLoading(false);
      }
    };

    fetchTruthIndex();
  }, [jobRole, city, offeredMaxSalary, supabase]);

  if (loading || !offeredMaxSalary || !indexData) {
    return null; // Don't show anything if no data or still loading
  }

  // Logic: Flag as suspiciously high if max offered is > 40% above the average market rate
  const suspiciousThreshold = indexData.average_salary * 1.4;
  const isSuspicious = offeredMaxSalary > suspiciousThreshold;

  if (isSuspicious) {
    return (
      <div className="flex items-center gap-1.5 mt-2 bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-200 text-[10px] font-bold">
        <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-amber-600" />
        <span>Unusually High Salary: Proceed with Caution</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 mt-2 bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-200 text-[10px] font-bold">
      <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
      <span>Aligns with Market Standard</span>
    </div>
  );
}
