export function getCityJobsMetadata(city: string) {
  return {
    title: `Jobs in ${city} | Latest ${city} Job Vacancies 2026 – DesiJobs.in`,
    description: `Find latest job vacancies in ${city}. Browse 1000+ jobs across BPO, IT, Sales, Banking, Healthcare, Manufacturing and more. Apply free on DesiJobs.in`,
    h1: `Jobs in ${city}`,
    intro: `Looking for jobs in ${city}? DesiJobs.in has the latest job vacancies across all industries in ${city}. Whether you are a fresher or experienced professional, find your next opportunity today.`,
  };
}

export function getIndustryJobsMetadata(industry: string) {
  return {
    title: `${industry} Jobs | Latest ${industry} Vacancies – DesiJobs.in`,
    description: `Find ${industry} jobs across India. Browse latest ${industry} job openings for freshers and experienced candidates. 100% free to apply on DesiJobs.in`,
    h1: `${industry} Jobs in India`,
    intro: `Find the latest ${industry} job opportunities in India. DesiJobs.in connects job seekers with top ${industry} employers. Browse vacancies and apply for free.`,
  };
}

export function getCityIndustryMetadata(city: string, industry: string) {
  return {
    title: `${industry} Jobs in ${city} | ${city} ${industry} Vacancies – DesiJobs.in`,
    description: `Find ${industry} jobs in ${city}. Latest ${industry} job openings in ${city} for freshers & experienced. Apply free on DesiJobs.in`,
    h1: `${industry} Jobs in ${city}`,
    intro: `Looking for ${industry} jobs in ${city}? Browse the latest ${industry} vacancies in ${city} on DesiJobs.in. All jobs are free to apply.`,
  };
}

export function getRoleJobsMetadata(role: string) {
  return {
    title: `${role} Jobs | Latest ${role} Vacancies in India – DesiJobs.in`,
    description: `Find ${role} job vacancies across India. Latest ${role} openings in top companies. Apply for free on DesiJobs.in`,
    h1: `${role} Jobs`,
    intro: `Find the latest ${role} jobs in India. DesiJobs.in lists thousands of ${role} vacancies across all major cities. Start your job search today, it's completely free.`,
  };
}
