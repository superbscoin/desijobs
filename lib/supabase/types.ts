export type UserType = "seeker" | "employer" | "admin";

export type JobType =
  | "full_time"
  | "part_time"
  | "work_from_home"
  | "internship"
  | "contract"
  | "freelance";

export type ApplicationStatus =
  | "applied"
  | "viewed"
  | "shortlisted"
  | "interview_scheduled"
  | "selected"
  | "rejected"
  | "withdrawn";

export type ReportReason =
  | "fake_job"
  | "charge_money"
  | "suspicious_link"
  | "abusive"
  | "incorrect_info"
  | "other";

export interface City {
  id: number;
  name: string;
  state: string;
  state_code: string;
  is_metro: boolean;
  slug: string;
  latitude?: number;
  longitude?: number;
}

export interface Industry {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_popular: boolean;
}

export interface JobRole {
  id: number;
  name: string;
  slug: string;
  industry_id: number | null;
  is_popular: boolean;
}

export interface Skill {
  id: number;
  name: string;
  slug: string;
  category: string;
}

export interface User {
  id: string;
  user_type: UserType;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  city_id: number | null;
  preferred_language: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SeekerProfile {
  id: string;
  headline: string | null;
  summary: string | null;
  experience_years: number;
  is_fresher: boolean;
  current_salary: number | null;
  expected_salary_min: number | null;
  expected_salary_max: number | null;
  notice_period_days: number;
  education_level: string | null;
  resume_url: string | null;
  resume_filename: string | null;
  profile_photo_url: string | null;
  gender: "male" | "female" | "other" | "prefer_not" | null;
  date_of_birth: string | null;
  is_open_to_remote: boolean;
  is_open_to_relocation: boolean;
  preferred_job_type: string | null;
  languages_known: string[];
  shift_preference: string | null;
  profile_completion_score: number;
  last_active: string;
}

export interface Company {
  id: string;
  company_name: string;
  company_size: string | null;
  industry_id: number | null;
  city_id: number | null;
  website: string | null;
  logo_url: string | null;
  description: string | null;
  founded_year: number | null;
  is_verified: boolean;
  gstin: string | null;
  slug: string;
  created_at: string;
}

export interface Job {
  id: string;
  employer_id: string;
  company_id: string;
  title: string;
  role_id: number | null;
  industry_id: number | null;
  city_id: number | null;
  locality: string | null;
  job_type: JobType;
  experience_min: number;
  experience_max: number | null;
  salary_min: number | null;
  salary_max: number | null;
  education_required: string | null;
  gender_preference: "male" | "female" | "any";
  shift_type: "morning" | "evening" | "night" | "rotational" | "any";
  languages_required: string[];
  openings: number;
  is_remote: boolean;
  is_urgent: boolean;
  description: string;
  requirements: string | null;
  benefits: string | null;
  application_instructions: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  show_contact: boolean;
  status: "active" | "paused" | "closed" | "pending_review" | "suspended";
  application_count: number;
  view_count: number;
  reports_count: number;
  suspension_reason: string | null;
  slug: string;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string;
  // Joined structures
  cities?: City;
  industries?: Industry;
  job_roles?: JobRole;
  companies?: Partial<Company> & { company_name: string; logo_url: string | null; is_verified: boolean };
}

export interface Application {
  id: string;
  job_id: string;
  seeker_id: string;
  status: ApplicationStatus;
  cover_letter: string | null;
  employer_notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined structures
  jobs?: Job;
  users?: User;
}

export interface JobReport {
  id: string;
  job_id: string;
  seeker_id: string;
  reason: ReportReason;
  description: string | null;
  created_at: string;
}

export interface AdminSettings {
  id: number;
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
}
