const YEAR = new Date().getFullYear();

// ─────────────────────────────────────────────────────────────────────────────
// Salary hint data per city (monthly ₹)
// ─────────────────────────────────────────────────────────────────────────────
export const CITY_SALARY_HINTS: Record<string, { min: number; max: number; popular: string[] }> = {
  Mumbai:       { min: 15000, max: 55000, popular: ["BPO / Call Centre", "IT / Software", "Banking / Finance", "Healthcare / Hospital"] },
  Delhi:        { min: 12000, max: 50000, popular: ["BPO / Call Centre", "Sales / Marketing", "Logistics", "Administration"] },
  Bangalore:    { min: 18000, max: 80000, popular: ["IT / Software", "BPO / Call Centre", "E-Commerce", "Manufacturing"] },
  Hyderabad:    { min: 13000, max: 55000, popular: ["IT / Software", "BPO / Call Centre", "Pharma / Biotech", "Healthcare / Hospital"] },
  Chennai:      { min: 12000, max: 45000, popular: ["IT / Software", "Manufacturing", "BPO / Call Centre", "Automotive"] },
  Pune:         { min: 14000, max: 55000, popular: ["IT / Software", "Automotive", "BPO / Call Centre", "Manufacturing"] },
  Kolkata:      { min: 10000, max: 35000, popular: ["BPO / Call Centre", "Banking / Finance", "Retail", "Healthcare / Hospital"] },
  Ahmedabad:    { min: 10000, max: 38000, popular: ["Manufacturing", "Textile", "IT / Software", "Banking / Finance"] },
  "Noida":      { min: 12000, max: 45000, popular: ["BPO / Call Centre", "IT / Software", "E-Commerce", "Manufacturing"] },
  Gurgaon:      { min: 15000, max: 60000, popular: ["IT / Software", "BPO / Call Centre", "Banking / Finance", "E-Commerce"] },
  Jaipur:       { min: 9000,  max: 30000, popular: ["Retail", "Manufacturing", "BPO / Call Centre", "Hospitality"] },
  Surat:        { min: 9000,  max: 30000, popular: ["Textile", "Manufacturing", "Retail", "Diamond Industry"] },
  Lucknow:      { min: 8000,  max: 28000, popular: ["Healthcare / Hospital", "Retail", "Education / Training", "BPO / Call Centre"] },
  Kochi:        { min: 10000, max: 35000, popular: ["IT / Software", "Healthcare / Hospital", "Hospitality", "Retail"] },
  Coimbatore:   { min: 9000,  max: 30000, popular: ["Manufacturing", "Textile", "IT / Software", "Retail"] },
  Nagpur:       { min: 8000,  max: 28000, popular: ["Healthcare / Hospital", "Retail", "Manufacturing", "BPO / Call Centre"] },
  Bhubaneswar:  { min: 8000,  max: 25000, popular: ["IT / Software", "Healthcare / Hospital", "Education / Training", "Government"] },
  Indore:       { min: 8000,  max: 28000, popular: ["Manufacturing", "IT / Software", "Retail", "BPO / Call Centre"] },
  Patna:        { min: 7000,  max: 22000, popular: ["Healthcare / Hospital", "Education / Training", "Government", "Retail"] },
  Visakhapatnam:{ min: 9000,  max: 30000, popular: ["Manufacturing", "IT / Software", "Healthcare / Hospital", "Retail"] },
};

// ─────────────────────────────────────────────────────────────────────────────
// Industry-specific salary ranges and LSI keywords
// ─────────────────────────────────────────────────────────────────────────────
export const INDUSTRY_DATA: Record<string, { salary: string; lsi: string[]; roles: string[] }> = {
  "BPO / Call Centre":     { salary: "₹12,000–₹35,000/month", lsi: ["telecaller", "customer support", "voice process", "non-voice", "chat support", "outbound calling", "inbound process"], roles: ["Telecaller", "Customer Care Executive", "Team Leader", "Quality Analyst"] },
  "IT / Software":         { salary: "₹25,000–₹1,20,000/month", lsi: ["software developer", "web developer", "data analyst", "DevOps", "react developer", "python developer", "java developer"], roles: ["Software Engineer", "Frontend Developer", "Data Analyst", "QA Engineer", "DevOps Engineer"] },
  "Healthcare / Hospital": { salary: "₹12,000–₹60,000/month", lsi: ["nurse", "doctor", "hospital staff", "medical officer", "lab technician", "pharmacist", "nursing assistant"], roles: ["Staff Nurse", "Lab Technician", "Medical Officer", "Hospital Admin", "Pharmacist"] },
  "Banking / Finance":     { salary: "₹18,000–₹55,000/month", lsi: ["bank jobs", "loan officer", "relationship manager", "insurance agent", "mutual fund", "financial advisor", "field executive"], roles: ["Loan Officer", "Relationship Manager", "Insurance Agent", "Branch Manager", "Credit Analyst"] },
  "Sales / Marketing":     { salary: "₹12,000–₹45,000/month", lsi: ["field sales", "business development", "marketing executive", "sales executive", "direct sales", "B2B sales", "channel sales"], roles: ["Sales Executive", "Business Development Executive", "Marketing Executive", "Area Sales Manager"] },
  "Logistics":             { salary: "₹10,000–₹35,000/month", lsi: ["delivery boy", "supply chain", "warehouse", "driver", "dispatch", "last mile delivery", "fleet management"], roles: ["Delivery Executive", "Warehouse Associate", "Logistics Coordinator", "Driver", "Packing Staff"] },
  "Manufacturing":         { salary: "₹10,000–₹30,000/month", lsi: ["factory worker", "production operator", "quality control", "machine operator", "assembly line", "fitter", "welder"], roles: ["Production Operator", "Quality Inspector", "Machine Operator", "Fitter", "Supervisor"] },
  "Retail":                { salary: "₹9,000–₹28,000/month", lsi: ["sales staff", "store executive", "cashier", "showroom", "mall jobs", "customer service", "visual merchandiser"], roles: ["Sales Associate", "Store Manager", "Cashier", "Visual Merchandiser", "Inventory Executive"] },
  "Education / Training":  { salary: "₹10,000–₹40,000/month", lsi: ["teacher", "faculty", "professor", "tutor", "trainer", "coaching institute", "school teacher", "edtech"], roles: ["Teacher", "Academic Coordinator", "Trainer", "Faculty", "Counsellor"] },
  "Hospitality":           { salary: "₹10,000–₹35,000/month", lsi: ["hotel jobs", "restaurant", "chef", "waiter", "front desk", "housekeeping", "hotel management"], roles: ["Receptionist", "F&B Executive", "Housekeeping", "Chef", "Front Office Executive"] },
  "E-Commerce":            { salary: "₹15,000–₹50,000/month", lsi: ["amazon seller", "catalog executive", "product listing", "returns management", "e-commerce operations", "marketplace"], roles: ["Catalog Executive", "Marketplace Manager", "E-Commerce Executive", "Customer Support"] },
  "Pharma / Biotech":      { salary: "₹15,000–₹55,000/month", lsi: ["medical representative", "MR", "pharma sales", "drug regulatory", "clinical research", "biotech researcher"], roles: ["Medical Representative", "Regulatory Affairs Executive", "Clinical Research Associate", "Pharma Sales"] },
  "Construction":          { salary: "₹10,000–₹35,000/month", lsi: ["civil engineer", "site engineer", "architect", "mason", "labour", "foreman", "quantity surveyor"], roles: ["Site Engineer", "Civil Engineer", "Foreman", "Project Manager", "Quantity Surveyor"] },
  "Automotive":            { salary: "₹12,000–₹40,000/month", lsi: ["automobile", "car mechanic", "service advisor", "workshop", "two-wheeler", "car technician", "showroom"], roles: ["Service Advisor", "Automobile Technician", "Workshop Manager", "Sales Executive", "Mechanic"] },
  "ITES / Tech Support":   { salary: "₹15,000–₹40,000/month", lsi: ["tech support", "helpdesk", "L1 support", "L2 support", "IT helpdesk", "network support", "system admin"], roles: ["Technical Support Executive", "Helpdesk Analyst", "System Administrator", "Network Engineer"] },
};

// ─────────────────────────────────────────────────────────────────────────────
// FAQ generators (returns array of {q, a} pairs)
// ─────────────────────────────────────────────────────────────────────────────
export function getCityFaqs(city: string): { q: string; a: string }[] {
  const hint = CITY_SALARY_HINTS[city];
  const salaryRange = hint ? `₹${hint.min.toLocaleString("en-IN")}–₹${hint.max.toLocaleString("en-IN")} per month` : "₹10,000–₹50,000 per month";
  const topIndustries = hint ? hint.popular.slice(0, 3).join(", ") : "BPO, IT, Sales, Banking";

  return [
    {
      q: `Are job applications in ${city} free on DesiJobs.in?`,
      a: `Yes, DesiJobs.in is 100% free for job seekers in ${city}. You never need to pay registration fees, subscription charges, or any kind of security deposit. Applying to any job in ${city} on DesiJobs.in is always free.`,
    },
    {
      q: `What is the average salary for jobs in ${city}?`,
      a: `Salaries for jobs in ${city} typically range from ${salaryRange} depending on the role, experience, and industry. Entry-level roles in BPO and Sales generally start at ₹10,000–₹18,000/month, while IT and Finance roles can go up to ₹80,000+/month.`,
    },
    {
      q: `What types of jobs are available in ${city}?`,
      a: `You can find a wide variety of jobs in ${city} across ${topIndustries}, and many other sectors. These include blue-collar jobs (delivery, driver, factory worker), grey-collar jobs (telecaller, sales), and white-collar jobs (IT, banking, healthcare).`,
    },
    {
      q: `Are there fresher jobs available in ${city}?`,
      a: `Yes! Many companies in ${city} actively hire freshers with no prior experience — especially in BPO, telecalling, retail, and sales. You can filter jobs by "Fresher" experience level on DesiJobs.in to find entry-level opportunities.`,
    },
    {
      q: `Are there work from home jobs in ${city}?`,
      a: `Yes, DesiJobs.in lists genuine work from home and hybrid jobs in ${city}. Categories like IT, BPO (non-voice/chat support), content writing, and data entry often have remote opportunities. You can filter by "Work From Home" to find them.`,
    },
    {
      q: `How do I protect myself from job scams while searching in ${city}?`,
      a: `DesiJobs.in verifies all employers before listing. However, always remember: legitimate employers in ${city} will NEVER ask you to pay money for a job. If any recruiter asks for a registration fee, training deposit, or laptop advance — it is a scam. Report it immediately on DesiJobs.in.`,
    },
  ];
}

export function getCityIndustryFaqs(city: string, industry: string): { q: string; a: string }[] {
  const ind = INDUSTRY_DATA[industry];
  const salary = ind ? ind.salary : "₹10,000–₹40,000/month";
  const roles = ind ? ind.roles.slice(0, 3).join(", ") : "various roles";

  return [
    {
      q: `What is the salary for ${industry} jobs in ${city}?`,
      a: `${industry} jobs in ${city} typically pay ${salary}. Common roles such as ${roles} are among the most in-demand. Salaries vary based on experience, company size, and specific role.`,
    },
    {
      q: `Are ${industry} jobs in ${city} free to apply?`,
      a: `Yes, all ${industry} job listings in ${city} on DesiJobs.in are 100% free to apply. We never charge job seekers. If any recruiter asks you for money, report it immediately.`,
    },
    {
      q: `What qualifications are required for ${industry} jobs in ${city}?`,
      a: `Minimum qualifications for ${industry} jobs in ${city} vary by role. Many entry-level positions accept 10th or 12th pass candidates, while technical or managerial roles may require graduation or specialized degrees. Check individual job postings for specific requirements.`,
    },
    {
      q: `Are there fresher ${industry} jobs in ${city}?`,
      a: `Yes! Many ${industry} companies in ${city} welcome freshers. Entry-level roles typically offer training and on-the-job learning. You can filter by "0 years experience" on DesiJobs.in to find fresher-friendly openings.`,
    },
    {
      q: `How do I find the best ${industry} jobs in ${city}?`,
      a: `Visit DesiJobs.in and search "${industry} jobs in ${city}". You can filter by salary, experience, job type (full-time/part-time/WFH), and shift preference. All results are real, employer-verified listings — no fake jobs or paid placements.`,
    },
    {
      q: `Can I apply for ${industry} jobs in ${city} without a resume?`,
      a: `Yes! On DesiJobs.in, you can apply for ${industry} jobs in ${city} directly with your phone number or WhatsApp. Many blue-collar and grey-collar employers in the ${industry} sector prefer a quick phone call over a formal resume.`,
    },
  ];
}

export function getRoleFaqs(role: string): { q: string; a: string }[] {
  return [
    {
      q: `Is DesiJobs.in free to find ${role} jobs?`,
      a: `Yes! DesiJobs.in is 100% free for ${role} job seekers across India. There are no registration fees, no subscription charges, and no hidden costs. Every ${role} job listing you see is free to apply.`,
    },
    {
      q: `What is the salary for ${role} jobs in India?`,
      a: `Salaries for ${role} positions in India vary by location, company, and experience. Entry-level ${role} positions typically start at ₹10,000–₹20,000/month, while experienced candidates can earn ₹30,000–₹60,000+ depending on the employer and city.`,
    },
    {
      q: `What qualifications do I need for ${role} jobs?`,
      a: `Requirements for ${role} jobs depend on the employer. Many companies hire freshers with basic communication skills and willingness to learn. Some technical ${role} positions may require relevant degrees or certifications. Check each job listing for specific requirements.`,
    },
    {
      q: `Are there ${role} jobs in my city on DesiJobs.in?`,
      a: `Yes! DesiJobs.in lists ${role} jobs across 200+ cities in India including Mumbai, Delhi, Bangalore, Hyderabad, Chennai, Pune, Kolkata, Ahmedabad, and many tier-2 cities. Use the location filter to find ${role} openings near you.`,
    },
    {
      q: `How do I apply for ${role} jobs online?`,
      a: `To apply for ${role} jobs on DesiJobs.in: (1) Search "${role} jobs" on our homepage, (2) Filter by city, salary, and experience, (3) Click on a job to view full details, (4) Click "Apply Now" or call/WhatsApp the recruiter directly. No middlemen, no fees.`,
    },
    {
      q: `How do I avoid fake ${role} job advertisements?`,
      a: `All ${role} job listings on DesiJobs.in are moderated. However, always remember: genuine ${role} employers will NEVER ask you to pay money. Avoid any recruiter asking for a "registration fee", "training deposit", or "security deposit" — these are scams. Report them on DesiJobs.in immediately.`,
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Schema.org JSON-LD generators
// ─────────────────────────────────────────────────────────────────────────────
export function getFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: {
        "@type": "Answer",
        text: a,
      },
    })),
  };
}

export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getJobPostingSchema(job: {
  title: string;
  description: string;
  slug: string;
  created_at: string;
  expires_at: string;
  job_type: string;
  experience_min: number;
  experience_max: number | null;
  salary_min: number | null;
  salary_max: number | null;
  is_remote: boolean;
  education_required: string | null;
  openings: number;
  companies?: { company_name: string; logo_url?: string | null; website?: string | null } | null;
  cities?: { name: string; state: string } | null;
}) {
  const employmentTypeMap: Record<string, string> = {
    full_time: "FULL_TIME",
    part_time: "PART_TIME",
    internship: "INTERN",
    contract: "CONTRACTOR",
    freelance: "CONTRACTOR",
    work_from_home: "FULL_TIME",
  };

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.created_at.split("T")[0],
    validThrough: job.expires_at.split("T")[0],
    employmentType: employmentTypeMap[job.job_type] ?? "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.companies?.company_name ?? "DesiJobs Employer",
      sameAs: job.companies?.website ?? "https://desijobs.in",
      logo: job.companies?.logo_url ?? "https://desijobs.in/logo.png",
    },
    jobLocation: job.is_remote
      ? { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IN" } }
      : {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: job.cities?.name ?? "India",
            addressRegion: job.cities?.state ?? "",
            addressCountry: "IN",
          },
        },
    url: `https://desijobs.in/jobs/${job.slug}`,
    jobBenefits: "No registration fee. Free to apply. Verified employer.",
    totalJobOpenings: job.openings,
    educationRequirements: job.education_required ?? "Any Graduate or 12th Pass",
    experienceRequirements: {
      "@type": "OccupationalExperienceRequirements",
      monthsOfExperience: job.experience_min * 12,
    },
  };

  if (job.salary_min) {
    schema.baseSalary = {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: {
        "@type": "QuantitativeValue",
        minValue: job.salary_min,
        maxValue: job.salary_max ?? job.salary_min * 1.5,
        unitText: "MONTH",
      },
    };
  }

  if (job.is_remote) {
    schema.jobLocationType = "TELECOMMUTE";
  }

  return schema;
}

// ─────────────────────────────────────────────────────────────────────────────
// Page metadata generators
// ─────────────────────────────────────────────────────────────────────────────
export function getCityJobsMetadata(city: string) {
  const hint = CITY_SALARY_HINTS[city];
  const industries = hint ? hint.popular.slice(0, 4).join(", ") : "BPO, IT, Sales, Banking";

  return {
    title: `Jobs in ${city} | Latest ${city} Job Vacancies ${YEAR} – DesiJobs.in`,
    description: `Find latest job vacancies in ${city} ${YEAR}. Browse 1000+ verified jobs across ${industries} and more. 100% free to apply — no registration fee. DesiJobs.in`,
    h1: `Jobs in ${city}`,
    intro: `Looking for jobs in ${city}? DesiJobs.in has the latest verified job vacancies across all industries in ${city}. Whether you are a fresher or experienced professional, find your next opportunity today — completely free. No middlemen, no placement agencies, no charges.`,
  };
}

export function getIndustryJobsMetadata(industry: string) {
  const ind = INDUSTRY_DATA[industry];
  const salary = ind ? ind.salary : "";
  const lsi = ind ? ind.lsi.slice(0, 3).join(", ") : "";

  return {
    title: `${industry} Jobs | Latest ${industry} Vacancies ${YEAR} – DesiJobs.in`,
    description: `Find ${industry} jobs across India ${YEAR}. ${salary ? `Average salary ${salary}. ` : ""}Browse latest ${industry} openings for freshers and experienced. ${lsi ? `Roles include: ${lsi}. ` : ""}100% free on DesiJobs.in`,
    h1: `${industry} Jobs in India`,
    intro: `Find the latest ${industry} job opportunities across India on DesiJobs.in. ${salary ? `Average pay for ${industry} jobs ranges from ${salary}.` : ""} We connect job seekers with verified employers — no fees, no fake job ads.`,
  };
}

export function getCityIndustryMetadata(city: string, industry: string) {
  const ind = INDUSTRY_DATA[industry];
  const salary = ind ? ind.salary : "";
  const roles = ind ? ind.roles.slice(0, 3).join(", ") : "";

  return {
    title: `${industry} Jobs in ${city} | ${city} ${industry} Vacancies ${YEAR} – DesiJobs.in`,
    description: `Find ${industry} jobs in ${city} ${YEAR}. ${salary ? `Salary: ${salary}. ` : ""}Latest ${industry} openings in ${city} for freshers & experienced. ${roles ? `Roles: ${roles}. ` : ""}Apply free on DesiJobs.in`,
    h1: `${industry} Jobs in ${city}`,
    intro: `Looking for ${industry} jobs in ${city}? DesiJobs.in lists the latest verified ${industry} vacancies in ${city}. ${salary ? `Typical salaries range from ${salary} depending on role and experience.` : ""} All listings are employer-verified and 100% free to apply.`,
  };
}

export function getRoleJobsMetadata(role: string) {
  return {
    title: `${role} Jobs | Latest ${role} Vacancies in India ${YEAR} – DesiJobs.in`,
    description: `Find ${role} job vacancies across India ${YEAR}. Browse verified ${role} openings in Mumbai, Delhi, Bangalore, Hyderabad & 200+ cities. Apply free on DesiJobs.in — no placement fee.`,
    h1: `${role} Jobs in India`,
    intro: `Find the latest ${role} jobs in India on DesiJobs.in. We list thousands of ${role} vacancies from verified employers across all major cities. Start your job search today — it is completely free with no registration fees or middlemen.`,
  };
}
