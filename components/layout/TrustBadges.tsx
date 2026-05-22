import { ShieldCheck, PhoneOff, Banknote, Users, FileCheck } from "lucide-react";

export default function TrustBadges() {
  const badges = [
    { icon: <span className="text-xl">🇮🇳</span>, label: "Made in India, Owned by Indians" },
    { icon: <ShieldCheck className="h-5 w-5 text-brand-600" />, label: "No Data Sold. Ever." },
    { icon: <PhoneOff className="h-5 w-5 text-brand-600" />, label: "No Spam Calls Guaranteed" },
    { icon: <Banknote className="h-5 w-5 text-brand-600" />, label: "Zero Fees — For Anyone, Always" },
    { icon: <Users className="h-5 w-5 text-brand-600" />, label: "Community Verified Employers" },
    { icon: <FileCheck className="h-5 w-5 text-brand-600" />, label: "DPDP Act 2023 Compliant" },
  ];

  return (
    <div className="py-8 bg-gray-50 border-y border-gray-200/50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8">
          {badges.map((badge, idx) => (
            <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-gray-100 shadow-sm text-sm font-semibold text-gray-700 whitespace-nowrap">
              {badge.icon}
              {badge.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
