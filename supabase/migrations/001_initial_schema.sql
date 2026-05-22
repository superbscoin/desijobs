-- ================================================================
-- DESIJOBS.IN — Complete Database Schema with Admin & Security Extensions
-- Run this in Supabase SQL Editor
-- ================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fast text search

-- ================================================================
-- STATIC LOOKUP TABLES (seeded once, rarely change)
-- ================================================================

CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  state_code VARCHAR(5) NOT NULL,
  is_metro BOOLEAN DEFAULT FALSE,
  slug VARCHAR(120) UNIQUE NOT NULL,
  latitude DECIMAL(9,6),
  longitude DECIMAL(9,6)
);

CREATE TABLE industries (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  is_popular BOOLEAN DEFAULT FALSE
);

CREATE TABLE job_roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  industry_id INTEGER REFERENCES industries(id) ON DELETE SET NULL,
  slug VARCHAR(150) UNIQUE NOT NULL,
  is_popular BOOLEAN DEFAULT FALSE
);

CREATE TABLE skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(50)
);

-- ================================================================
-- USER TABLES
-- ================================================================

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('seeker', 'employer', 'admin')),
  full_name VARCHAR(200),
  email VARCHAR(200),
  phone VARCHAR(15),
  whatsapp VARCHAR(15),
  city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
  preferred_language VARCHAR(10) DEFAULT 'en',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helper security function to verify admin context in RLS policies
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid() AND user_type = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================
-- SEEKER PROFILE
-- ================================================================

CREATE TABLE seeker_profiles (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline VARCHAR(200),
  summary TEXT,
  experience_years SMALLINT DEFAULT 0,
  is_fresher BOOLEAN DEFAULT FALSE,
  current_salary INTEGER,
  expected_salary_min INTEGER,
  expected_salary_max INTEGER,
  notice_period_days SMALLINT DEFAULT 0,
  education_level VARCHAR(50),
  resume_url TEXT,
  resume_filename VARCHAR(200),
  profile_photo_url TEXT,
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other', 'prefer_not')),
  date_of_birth DATE,
  is_open_to_remote BOOLEAN DEFAULT FALSE,
  is_open_to_relocation BOOLEAN DEFAULT FALSE,
  preferred_job_type VARCHAR(20),
  languages_known TEXT[] DEFAULT '{}',
  shift_preference VARCHAR(20),
  profile_completion_score SMALLINT DEFAULT 0,
  last_active TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE seeker_skills (
  seeker_id UUID REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  skill_id INTEGER REFERENCES skills(id) ON DELETE CASCADE,
  proficiency VARCHAR(20) DEFAULT 'intermediate'
  CHECK (proficiency IN ('beginner', 'intermediate', 'expert')),
  PRIMARY KEY (seeker_id, skill_id)
);

CREATE TABLE seeker_experience (
  id SERIAL PRIMARY KEY,
  seeker_id UUID REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  company_name VARCHAR(200) NOT NULL,
  job_title VARCHAR(200) NOT NULL,
  industry_id INTEGER REFERENCES industries(id) ON DELETE SET NULL,
  city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
  start_month SMALLINT,
  start_year SMALLINT,
  end_month SMALLINT,
  end_year SMALLINT,
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE seeker_education (
  id SERIAL PRIMARY KEY,
  seeker_id UUID REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  institution VARCHAR(200) NOT NULL,
  degree VARCHAR(200),
  field_of_study VARCHAR(200),
  start_year SMALLINT,
  end_year SMALLINT,
  is_current BOOLEAN DEFAULT FALSE,
  percentage_or_cgpa VARCHAR(20)
);

-- ================================================================
-- EMPLOYER / COMPANY
-- ================================================================

CREATE TABLE companies (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(200) NOT NULL,
  company_size VARCHAR(30) CHECK (company_size IN (
    '1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'
  )),
  industry_id INTEGER REFERENCES industries(id) ON DELETE SET NULL,
  city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
  website VARCHAR(500),
  logo_url TEXT,
  description TEXT,
  founded_year SMALLINT,
  is_verified BOOLEAN DEFAULT FALSE,
  gstin VARCHAR(20),
  slug VARCHAR(250) UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- JOBS (With Fraud / Moderation additions)
-- ================================================================

CREATE TABLE jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,

  -- Core details
  title VARCHAR(200) NOT NULL,
  role_id INTEGER REFERENCES job_roles(id) ON DELETE SET NULL,
  industry_id INTEGER REFERENCES industries(id) ON DELETE SET NULL,
  city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
  locality VARCHAR(200),

  -- Job type
  job_type VARCHAR(30) NOT NULL CHECK (job_type IN (
    'full_time', 'part_time', 'work_from_home', 'internship', 'contract', 'freelance'
  )),

  -- Requirements
  experience_min SMALLINT DEFAULT 0,
  experience_max SMALLINT,
  salary_min INTEGER,
  salary_max INTEGER,
  education_required VARCHAR(50),
  gender_preference VARCHAR(10) DEFAULT 'any' CHECK (gender_preference IN ('male', 'female', 'any')),
  shift_type VARCHAR(20) DEFAULT 'any' CHECK (shift_type IN (
    'morning', 'evening', 'night', 'rotational', 'any'
  )),
  languages_required TEXT[] DEFAULT '{}',
  openings SMALLINT DEFAULT 1,
  is_remote BOOLEAN DEFAULT FALSE,
  is_urgent BOOLEAN DEFAULT FALSE,

  -- Content
  description TEXT NOT NULL,
  requirements TEXT,
  benefits TEXT,
  application_instructions TEXT,

  -- Contact
  contact_email VARCHAR(200),
  contact_phone VARCHAR(15),
  contact_whatsapp VARCHAR(15),
  show_contact BOOLEAN DEFAULT TRUE,

  -- Status, counters & fraud tracking
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN (
    'active', 'paused', 'closed', 'pending_review', 'suspended'
  )),
  application_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  reports_count INTEGER DEFAULT 0,
  suspension_reason TEXT,

  -- SEO
  slug VARCHAR(400) UNIQUE,
  meta_title VARCHAR(200),
  meta_description VARCHAR(400),

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days')
);

CREATE TABLE job_skills (
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  skill_id INTEGER REFERENCES skills(id) ON DELETE CASCADE,
  is_required BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (job_id, skill_id)
);

-- ================================================================
-- APPLICATIONS
-- ================================================================

CREATE TABLE applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  seeker_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'applied' CHECK (status IN (
    'applied', 'viewed', 'shortlisted', 'interview_scheduled',
    'selected', 'rejected', 'withdrawn'
  )),
  cover_letter TEXT,
  employer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (job_id, seeker_id)
);

-- ================================================================
-- PORTAL SECURITY & REPORTING SYSTEMS [NEW]
-- ================================================================

CREATE TABLE job_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  seeker_id UUID REFERENCES users(id) ON DELETE CASCADE,
  reason VARCHAR(100) NOT NULL CHECK (reason IN (
    'fake_job', 'charge_money', 'suspicious_link', 'abusive', 'incorrect_info', 'other'
  )),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (job_id, seeker_id)
);

CREATE TABLE admin_settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- ENGAGEMENT
-- ================================================================

CREATE TABLE saved_jobs (
  seeker_id UUID REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (seeker_id, job_id)
);

CREATE TABLE job_alerts (
  id SERIAL PRIMARY KEY,
  seeker_id UUID REFERENCES users(id) ON DELETE CASCADE,
  keywords TEXT,
  city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
  industry_id INTEGER REFERENCES industries(id) ON DELETE SET NULL,
  role_id INTEGER REFERENCES job_roles(id) ON DELETE SET NULL,
  job_type VARCHAR(30),
  salary_min INTEGER,
  experience_max SMALLINT,
  is_active BOOLEAN DEFAULT TRUE,
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  action_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- INDEXES (Critical for performance)
-- ================================================================

-- Jobs search indexes
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_city ON jobs(city_id);
CREATE INDEX idx_jobs_industry ON jobs(industry_id);
CREATE INDEX idx_jobs_role ON jobs(role_id);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX idx_jobs_employer ON jobs(employer_id);
CREATE INDEX idx_jobs_salary ON jobs(salary_min, salary_max);
CREATE INDEX idx_jobs_experience ON jobs(experience_min, experience_max);
CREATE INDEX idx_jobs_type ON jobs(job_type);
CREATE INDEX idx_jobs_is_remote ON jobs(is_remote);
CREATE INDEX idx_jobs_expires_at ON jobs(expires_at);

-- Full text search index combining title and description
CREATE INDEX idx_jobs_fts ON jobs USING gin(
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
);

-- Seeker search indexes
CREATE INDEX idx_seeker_city ON seeker_profiles(id);
CREATE INDEX idx_seeker_experience ON seeker_profiles(experience_years);
CREATE INDEX idx_seeker_last_active ON seeker_profiles(last_active DESC);

-- Applications
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_seeker ON applications(seeker_id);
CREATE INDEX idx_applications_status ON applications(status);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- ================================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE seeker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE seeker_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE seeker_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE seeker_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- USERS: read own, update own, admin full access
CREATE POLICY "users_select" ON users FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "users_update" ON users FOR UPDATE USING (auth.uid() = id OR is_admin());
CREATE POLICY "users_insert" ON users FOR INSERT WITH CHECK (auth.uid() = id OR is_admin());

-- SEEKER PROFILES: owner full CRUD, employer can select candidates, admins can manage
CREATE POLICY "seeker_profile_owner" ON seeker_profiles FOR ALL USING (auth.uid() = id OR is_admin());
CREATE POLICY "seeker_profile_employer_read" ON seeker_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type = 'employer')
);

-- SEEKER skills/experience/education: owner and admins only
CREATE POLICY "seeker_skills_policy" ON seeker_skills FOR ALL USING (auth.uid() = seeker_id OR is_admin());
CREATE POLICY "seeker_exp_policy" ON seeker_experience FOR ALL USING (auth.uid() = seeker_id OR is_admin());
CREATE POLICY "seeker_edu_policy" ON seeker_education FOR ALL USING (auth.uid() = seeker_id OR is_admin());

-- COMPANIES: owner and admin CRUD, public read
CREATE POLICY "company_owner" ON companies FOR ALL USING (auth.uid() = id OR is_admin());
CREATE POLICY "company_public_read" ON companies FOR SELECT USING (TRUE);

-- JOBS: employer CRUD, public read active jobs, admin full access
CREATE POLICY "jobs_employer_crud" ON jobs FOR ALL USING (auth.uid() = employer_id OR is_admin());
CREATE POLICY "jobs_public_read" ON jobs FOR SELECT USING (status = 'active' AND expires_at > NOW());

-- APPLICATIONS: seeker CRUD own, employer manage for their jobs, admin full access
CREATE POLICY "app_seeker_crud" ON applications FOR ALL USING (auth.uid() = seeker_id OR is_admin());
CREATE POLICY "app_employer_policy" ON applications FOR ALL USING (
  EXISTS (SELECT 1 FROM jobs WHERE jobs.id = job_id AND jobs.employer_id = auth.uid())
);

-- SAVED JOBS: seeker & admin only
CREATE POLICY "saved_jobs_owner" ON saved_jobs FOR ALL USING (auth.uid() = seeker_id OR is_admin());

-- JOB ALERTS: seeker & admin only
CREATE POLICY "job_alerts_owner" ON job_alerts FOR ALL USING (auth.uid() = seeker_id OR is_admin());

-- NOTIFICATIONS: user & admin only
CREATE POLICY "notifications_owner" ON notifications FOR ALL USING (auth.uid() = user_id OR is_admin());

-- JOB SKILLS: managed by employer & admin, public read
CREATE POLICY "job_skills_employer" ON job_skills FOR ALL USING (
  EXISTS (SELECT 1 FROM jobs WHERE jobs.id = job_id AND jobs.employer_id = auth.uid()) OR is_admin()
);
CREATE POLICY "job_skills_public_read" ON job_skills FOR SELECT USING (TRUE);

-- JOB REPORTS: seeker insert, admin full control, employer no access
CREATE POLICY "job_reports_insert" ON job_reports FOR INSERT WITH CHECK (auth.uid() = seeker_id);
CREATE POLICY "job_reports_admin" ON job_reports FOR ALL USING (is_admin());

-- ADMIN SETTINGS: public read, admin edit
CREATE POLICY "admin_settings_read" ON admin_settings FOR SELECT USING (TRUE);
CREATE POLICY "admin_settings_admin" ON admin_settings FOR ALL USING (is_admin());

-- Static lookup tables: public read, admin edit, no write from client
CREATE POLICY "cities_public_read" ON cities FOR SELECT USING (TRUE);
CREATE POLICY "industries_public_read" ON industries FOR SELECT USING (TRUE);
CREATE POLICY "job_roles_public_read" ON job_roles FOR SELECT USING (TRUE);
CREATE POLICY "skills_public_read" ON skills FOR SELECT USING (TRUE);

CREATE POLICY "cities_admin" ON cities FOR ALL USING (is_admin());
CREATE POLICY "industries_admin" ON industries FOR ALL USING (is_admin());
CREATE POLICY "job_roles_admin" ON job_roles FOR ALL USING (is_admin());
CREATE POLICY "skills_admin" ON skills FOR ALL USING (is_admin());

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- TRIGGERS & RPC FUNCTIONS
-- ================================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jobs_updated_at BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-increment application_count on jobs
CREATE OR REPLACE FUNCTION increment_application_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE jobs SET application_count = application_count + 1 WHERE id = NEW.job_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_increment_app_count AFTER INSERT ON applications
  FOR EACH ROW EXECUTE FUNCTION increment_application_count();

-- Auto-increment job reports and implement auto-suspension
CREATE OR REPLACE FUNCTION increment_job_reports_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE jobs SET reports_count = reports_count + 1 WHERE id = NEW.job_id;
  
  -- Auto-suspend job if report threshold is exceeded (e.g. 3 reports)
  UPDATE jobs 
  SET status = 'pending_review', 
      suspension_reason = 'Automatically suspended due to 3 or more user reports. Awaiting admin review.'
  WHERE id = NEW.job_id AND reports_count >= 3 AND status = 'active';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_increment_job_reports AFTER INSERT ON job_reports
  FOR EACH ROW EXECUTE FUNCTION increment_job_reports_count();

-- Auto-generate job slug on insert
CREATE OR REPLACE FUNCTION generate_job_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  city_name TEXT;
  final_slug TEXT;
BEGIN
  SELECT name INTO city_name FROM cities WHERE id = NEW.city_id;
  base_slug := lower(regexp_replace(NEW.title, '[^a-zA-Z0-9\s]', '', 'g'));
  base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
  IF city_name IS NOT NULL THEN
    base_slug := base_slug || '-in-' || lower(regexp_replace(city_name, '\s+', '-', 'g'));
  END IF;
  final_slug := base_slug || '-' || substr(NEW.id::text, 1, 8);
  NEW.slug := final_slug;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_job_slug BEFORE INSERT ON jobs
  FOR EACH ROW WHEN (NEW.slug IS NULL) EXECUTE FUNCTION generate_job_slug();

-- RPC function to increment job views asynchronously
CREATE OR REPLACE FUNCTION increment_view_count(job_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE jobs SET view_count = view_count + 1 WHERE id = job_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
