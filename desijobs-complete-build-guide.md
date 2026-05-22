# DesiJobs.in — Complete AI-Agent Build Guide
### India's Free Job Portal · Full-Stack · SEO-First · Zero-Cost Infrastructure

---

> **HOW TO USE THIS DOCUMENT**
> Feed each Phase as a single block to your AI agent (Claude Code / Cursor / Windsurf).
> Never skip a phase. Never combine two phases in one prompt.
> After each phase, verify the checklist before proceeding.
> If the agent makes a mistake, paste the error + the original phase block again.

---

## PART 0 — ARCHITECTURE DECISIONS

### Why This Stack (Free Forever, Scales to Millions)

| Layer | Tool | Free Tier | Why |
|---|---|---|---|
| Frontend | Next.js 14 (App Router) | Unlimited | ISR for SEO, Edge Runtime |
| Hosting | Vercel | 100 GB bandwidth/mo | Zero-config Next.js, global CDN |
| Database | Supabase PostgreSQL | 500 MB, 50k MAU | Auth + DB + Realtime in one |
| File Storage | Cloudflare R2 | 10 GB, 10M reads/mo | Resumes, logos — zero egress cost |
| CDN + Cache | Cloudflare (free plan) | Unlimited bandwidth | Cache SEO pages at edge |
| SEO Static Data | Cloudflare D1 | 5 GB, 5M reads/day | City/industry/role seed data |
| Email | Brevo (Sendinblue) | 300 emails/day free | OTP, alerts, notifications |
| Search | Postgres Full-Text Search | Free (built-in) | No external search service needed |
| OG Images | @vercel/og | Free | Dynamic job card images for social |

### Scaling Strategy (Honest)
- **0–10k users**: Supabase free handles everything
- **10k–100k users**: Add Cloudflare Cache for job listing pages (reduces DB reads by ~80%)
- **100k–1M users**: Supabase Pro ($25/mo) OR migrate to PlanetScale/Neon free tier + keep Vercel
- **SEO pages**: Always static/ISR — no DB cost regardless of traffic

### Data Minimization Rules (Critical for free tier)
1. Job listings: revalidate every 1 hour (not per-request)
2. SEO city/industry pages: revalidate every 24 hours
3. Search: use server-side pagination, max 20 results per page
4. Resumes: max 2MB PDF, stored on R2, not Supabase storage
5. Profile photos: compress to WebP 200×200px before upload
6. Never fetch SELECT * — always specify columns

---

## PART 1 — FEATURE SPECIFICATION

### For Job Seekers
- [ ] Register/Login (OTP via phone/email + Google OAuth)
- [ ] Profile Builder (experience, education, skills, languages known)
- [ ] Resume Upload (PDF, max 2MB) + Resume Parser (optional Phase 2)
- [ ] Job Search (keyword + city + industry + salary + experience filters)
- [ ] One-Click Apply + Cover Letter (optional)
- [ ] Application Tracker (applied / viewed / shortlisted / rejected)
- [ ] Saved Jobs list
- [ ] Job Alerts (email when matching job posted)
- [ ] WhatsApp Apply link generator
- [ ] Profile Completeness score (gamification)
- [ ] Freshers-friendly: 0 experience welcome flag

### For Employers / Recruiters
- [ ] Register/Login (same auth, role = employer)
- [ ] Company Profile (name, logo, size, industry, city, GST optional)
- [ ] Post a Job (FREE, no limits)
- [ ] Job Form Fields: title, role, industry, city, locality, type, salary range, experience range, description, requirements, openings, gender preference, education required, remote/partial/onsite, languages required, skills required
- [ ] Applicant Management Dashboard (view, shortlist, reject, download resume)
- [ ] Candidate Search (search seekers by skills + city + experience)
- [ ] WhatsApp notify shortlisted candidates
- [ ] Job performance stats (views, applications)
- [ ] Bulk download applicant data (CSV)

### Indian Market Specific
- [ ] 200+ Indian cities in dropdown (with state grouping)
- [ ] INR salary ranges with standard Indian brackets (10k-15k, 15k-25k, etc.)
- [ ] 20+ regional languages (for "Languages Known" field)
- [ ] "Freshers Welcome" flag on jobs
- [ ] Industries specific to India: BPO, KPO, IT, ITES, Banking, NBFC, Pharma, Textile, etc.
- [ ] Common Indian roles: Customer Care, Data Entry, Sales, Field Officer, etc.
- [ ] WhatsApp contact option (Indians prefer WhatsApp over email)
- [ ] Mobile-first design (70%+ Indian users are on mobile)
- [ ] Work From Home filter (post-COVID demand remains high)
- [ ] Night Shift / Rotational Shift filter (BPO sector)

---

## PART 2 — DIRECTORY STRUCTURE

```
desijobs/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (seeker)/
│   │   ├── dashboard/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── applications/page.tsx
│   │   └── saved-jobs/page.tsx
│   ├── (employer)/
│   │   ├── dashboard/page.tsx
│   │   ├── post-job/page.tsx
│   │   ├── my-jobs/page.tsx
│   │   └── applicants/[jobId]/page.tsx
│   ├── jobs/
│   │   ├── page.tsx                          ← /jobs (search page)
│   │   ├── [slug]/page.tsx                   ← /jobs/data-entry-hyderabad-xyz
│   │   ├── in-[city]/page.tsx                ← /jobs/in-hyderabad (SEO)
│   │   ├── in-[city]/[industry]/page.tsx     ← /jobs/in-hyderabad/bpo (SEO)
│   │   └── [role]-jobs/page.tsx              ← /jobs/data-entry-jobs (SEO)
│   ├── companies/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── blog/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── sitemap.ts                            ← dynamic sitemap
│   ├── robots.ts
│   ├── layout.tsx
│   └── page.tsx                             ← homepage
├── components/
│   ├── ui/                                  ← shadcn components
│   ├── jobs/
│   │   ├── JobCard.tsx
│   │   ├── JobFilters.tsx
│   │   ├── JobSearchBar.tsx
│   │   └── ApplyButton.tsx
│   ├── profile/
│   │   ├── SeekerProfileForm.tsx
│   │   └── CompanyProfileForm.tsx
│   └── seo/
│       └── StructuredData.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── data/
│   │   ├── cities.ts                        ← 200+ Indian cities (static)
│   │   ├── industries.ts                    ← 40+ industries (static)
│   │   ├── roles.ts                         ← 150+ job roles (static)
│   │   ├── skills.ts                        ← 200+ skills (static)
│   │   └── salary-brackets.ts
│   ├── seo/
│   │   ├── generateMetadata.ts
│   │   └── generateStructuredData.ts
│   └── utils.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
├── public/
│   ├── logo.svg
│   └── og-default.jpg
├── middleware.ts
├── next.config.js
└── package.json
```

---

## PART 3 — COMPLETE DATABASE SCHEMA

### File: `supabase/migrations/001_initial_schema.sql`

```sql
-- ================================================================
-- DESIJOBS.IN — Complete Database Schema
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
  user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('seeker', 'employer')),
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
  -- 10th Pass, 12th Pass, Diploma, Graduate, Post Graduate, PhD
  resume_url TEXT,
  resume_filename VARCHAR(200),
  profile_photo_url TEXT,
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other', 'prefer_not')),
  date_of_birth DATE,
  is_open_to_remote BOOLEAN DEFAULT FALSE,
  is_open_to_relocation BOOLEAN DEFAULT FALSE,
  preferred_job_type VARCHAR(20),
  -- full_time, part_time, work_from_home, internship, contract
  languages_known TEXT[] DEFAULT '{}',
  shift_preference VARCHAR(20),
  -- any, morning, evening, night, rotational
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
-- JOBS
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

  -- Status & counters
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN (
    'active', 'paused', 'closed', 'pending_review'
  )),
  application_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,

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
  -- application_status_changed, new_job_match, new_applicant, profile_viewed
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
-- Full text search on job title and description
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

-- USERS: read own row, update own row
CREATE POLICY "users_select_own" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- SEEKER PROFILES: owners can CRUD, employers can read (for candidate search)
CREATE POLICY "seeker_profile_owner" ON seeker_profiles
  FOR ALL USING (auth.uid() = id);
CREATE POLICY "seeker_profile_employer_read" ON seeker_profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type = 'employer')
  );

-- SEEKER skills/experience/education: owner only
CREATE POLICY "seeker_skills_owner" ON seeker_skills FOR ALL USING (auth.uid() = seeker_id);
CREATE POLICY "seeker_exp_owner" ON seeker_experience FOR ALL USING (auth.uid() = seeker_id);
CREATE POLICY "seeker_edu_owner" ON seeker_education FOR ALL USING (auth.uid() = seeker_id);

-- COMPANIES: owner CRUD, public read
CREATE POLICY "company_owner" ON companies FOR ALL USING (auth.uid() = id);
CREATE POLICY "company_public_read" ON companies FOR SELECT USING (TRUE);

-- JOBS: employer CRUD own, public read active jobs
CREATE POLICY "jobs_employer_crud" ON jobs
  FOR ALL USING (auth.uid() = employer_id);
CREATE POLICY "jobs_public_read" ON jobs
  FOR SELECT USING (status = 'active' AND expires_at > NOW());

-- APPLICATIONS: seeker can insert/read own; employer can read/update for their jobs
CREATE POLICY "applications_seeker_insert" ON applications
  FOR INSERT WITH CHECK (auth.uid() = seeker_id);
CREATE POLICY "applications_seeker_read" ON applications
  FOR SELECT USING (auth.uid() = seeker_id);
CREATE POLICY "applications_seeker_withdraw" ON applications
  FOR UPDATE USING (auth.uid() = seeker_id);
CREATE POLICY "applications_employer_read" ON applications
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM jobs WHERE jobs.id = job_id AND jobs.employer_id = auth.uid())
  );
CREATE POLICY "applications_employer_update" ON applications
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM jobs WHERE jobs.id = job_id AND jobs.employer_id = auth.uid())
  );

-- SAVED JOBS: seeker only
CREATE POLICY "saved_jobs_owner" ON saved_jobs FOR ALL USING (auth.uid() = seeker_id);

-- JOB ALERTS: seeker only
CREATE POLICY "job_alerts_owner" ON job_alerts FOR ALL USING (auth.uid() = seeker_id);

-- NOTIFICATIONS: user only
CREATE POLICY "notifications_owner" ON notifications FOR ALL USING (auth.uid() = user_id);

-- JOB SKILLS: employer can manage, public read
CREATE POLICY "job_skills_employer" ON job_skills
  FOR ALL USING (
    EXISTS (SELECT 1 FROM jobs WHERE jobs.id = job_id AND jobs.employer_id = auth.uid())
  );
CREATE POLICY "job_skills_public_read" ON job_skills FOR SELECT USING (TRUE);

-- Static tables: public read, no write from client
CREATE POLICY "cities_public_read" ON cities FOR SELECT USING (TRUE);
CREATE POLICY "industries_public_read" ON industries FOR SELECT USING (TRUE);
CREATE POLICY "job_roles_public_read" ON job_roles FOR SELECT USING (TRUE);
CREATE POLICY "skills_public_read" ON skills FOR SELECT USING (TRUE);

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- TRIGGERS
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

-- Auto-generate job slug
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
```

---

## PART 4 — SEED DATA

### File: `supabase/seed.sql`

```sql
-- ================================================================
-- CITIES (Top 200 Indian Cities)
-- ================================================================
INSERT INTO cities (name, state, state_code, is_metro, slug) VALUES
-- Metros
('Mumbai', 'Maharashtra', 'MH', TRUE, 'mumbai'),
('Delhi', 'Delhi', 'DL', TRUE, 'delhi'),
('Bangalore', 'Karnataka', 'KA', TRUE, 'bangalore'),
('Hyderabad', 'Telangana', 'TS', TRUE, 'hyderabad'),
('Chennai', 'Tamil Nadu', 'TN', TRUE, 'chennai'),
('Kolkata', 'West Bengal', 'WB', TRUE, 'kolkata'),
('Pune', 'Maharashtra', 'MH', TRUE, 'pune'),
('Ahmedabad', 'Gujarat', 'GJ', TRUE, 'ahmedabad'),
-- Major Cities
('Jaipur', 'Rajasthan', 'RJ', FALSE, 'jaipur'),
('Lucknow', 'Uttar Pradesh', 'UP', FALSE, 'lucknow'),
('Surat', 'Gujarat', 'GJ', FALSE, 'surat'),
('Kanpur', 'Uttar Pradesh', 'UP', FALSE, 'kanpur'),
('Nagpur', 'Maharashtra', 'MH', FALSE, 'nagpur'),
('Patna', 'Bihar', 'BR', FALSE, 'patna'),
('Indore', 'Madhya Pradesh', 'MP', FALSE, 'indore'),
('Vadodara', 'Gujarat', 'GJ', FALSE, 'vadodara'),
('Ghaziabad', 'Uttar Pradesh', 'UP', FALSE, 'ghaziabad'),
('Ludhiana', 'Punjab', 'PB', FALSE, 'ludhiana'),
('Agra', 'Uttar Pradesh', 'UP', FALSE, 'agra'),
('Nashik', 'Maharashtra', 'MH', FALSE, 'nashik'),
('Faridabad', 'Haryana', 'HR', FALSE, 'faridabad'),
('Meerut', 'Uttar Pradesh', 'UP', FALSE, 'meerut'),
('Rajkot', 'Gujarat', 'GJ', FALSE, 'rajkot'),
('Varanasi', 'Uttar Pradesh', 'UP', FALSE, 'varanasi'),
('Amritsar', 'Punjab', 'PB', FALSE, 'amritsar'),
('Allahabad', 'Uttar Pradesh', 'UP', FALSE, 'allahabad'),
('Ranchi', 'Jharkhand', 'JH', FALSE, 'ranchi'),
('Coimbatore', 'Tamil Nadu', 'TN', FALSE, 'coimbatore'),
('Jodhpur', 'Rajasthan', 'RJ', FALSE, 'jodhpur'),
('Madurai', 'Tamil Nadu', 'TN', FALSE, 'madurai'),
('Raipur', 'Chhattisgarh', 'CG', FALSE, 'raipur'),
('Kota', 'Rajasthan', 'RJ', FALSE, 'kota'),
('Chandigarh', 'Punjab', 'PB', FALSE, 'chandigarh'),
('Guwahati', 'Assam', 'AS', FALSE, 'guwahati'),
('Solapur', 'Maharashtra', 'MH', FALSE, 'solapur'),
('Tiruchirappalli', 'Tamil Nadu', 'TN', FALSE, 'tiruchirappalli'),
('Bareilly', 'Uttar Pradesh', 'UP', FALSE, 'bareilly'),
('Mysuru', 'Karnataka', 'KA', FALSE, 'mysuru'),
('Visakhapatnam', 'Andhra Pradesh', 'AP', FALSE, 'visakhapatnam'),
('Vijayawada', 'Andhra Pradesh', 'AP', FALSE, 'vijayawada'),
('Navi Mumbai', 'Maharashtra', 'MH', FALSE, 'navi-mumbai'),
('Thane', 'Maharashtra', 'MH', FALSE, 'thane'),
('Noida', 'Uttar Pradesh', 'UP', FALSE, 'noida'),
('Gurugram', 'Haryana', 'HR', FALSE, 'gurugram'),
('Bhopal', 'Madhya Pradesh', 'MP', FALSE, 'bhopal'),
('Kochi', 'Kerala', 'KL', FALSE, 'kochi'),
('Thiruvananthapuram', 'Kerala', 'KL', FALSE, 'thiruvananthapuram'),
('Kozhikode', 'Kerala', 'KL', FALSE, 'kozhikode'),
('Thrissur', 'Kerala', 'KL', FALSE, 'thrissur'),
('Jabalpur', 'Madhya Pradesh', 'MP', FALSE, 'jabalpur'),
('Gwalior', 'Madhya Pradesh', 'MP', FALSE, 'gwalior'),
('Aurangabad', 'Maharashtra', 'MH', FALSE, 'aurangabad'),
('Dhanbad', 'Jharkhand', 'JH', FALSE, 'dhanbad'),
('Amravati', 'Maharashtra', 'MH', FALSE, 'amravati'),
('Nellore', 'Andhra Pradesh', 'AP', FALSE, 'nellore'),
('Tiruppur', 'Tamil Nadu', 'TN', FALSE, 'tiruppur'),
('Puducherry', 'Puducherry', 'PY', FALSE, 'puducherry'),
('Bikaner', 'Rajasthan', 'RJ', FALSE, 'bikaner'),
('Salem', 'Tamil Nadu', 'TN', FALSE, 'salem'),
('Warangal', 'Telangana', 'TS', FALSE, 'warangal'),
('Guntur', 'Andhra Pradesh', 'AP', FALSE, 'guntur'),
('Bhavnagar', 'Gujarat', 'GJ', FALSE, 'bhavnagar'),
('Dehradun', 'Uttarakhand', 'UK', FALSE, 'dehradun'),
('Kolhapur', 'Maharashtra', 'MH', FALSE, 'kolhapur'),
('Ajmer', 'Rajasthan', 'RJ', FALSE, 'ajmer'),
('Tirunelveli', 'Tamil Nadu', 'TN', FALSE, 'tirunelveli'),
('Siliguri', 'West Bengal', 'WB', FALSE, 'siliguri'),
('Cuttack', 'Odisha', 'OD', FALSE, 'cuttack'),
('Bhubaneswar', 'Odisha', 'OD', FALSE, 'bhubaneswar'),
('Moradabad', 'Uttar Pradesh', 'UP', FALSE, 'moradabad'),
('Gorakhpur', 'Uttar Pradesh', 'UP', FALSE, 'gorakhpur'),
('Aligarh', 'Uttar Pradesh', 'UP', FALSE, 'aligarh'),
('Jalandhar', 'Punjab', 'PB', FALSE, 'jalandhar'),
('Mangaluru', 'Karnataka', 'KA', FALSE, 'mangaluru'),
('Hubli-Dharwad', 'Karnataka', 'KA', FALSE, 'hubli-dharwad'),
('Belgaum', 'Karnataka', 'KA', FALSE, 'belgaum'),
('Shimla', 'Himachal Pradesh', 'HP', FALSE, 'shimla'),
('Panaji', 'Goa', 'GA', FALSE, 'panaji'),
('Jammu', 'Jammu and Kashmir', 'JK', FALSE, 'jammu'),
('Srinagar', 'Jammu and Kashmir', 'JK', FALSE, 'srinagar'),
('Imphal', 'Manipur', 'MN', FALSE, 'imphal'),
('Agartala', 'Tripura', 'TR', FALSE, 'agartala'),
('Shillong', 'Meghalaya', 'ML', FALSE, 'shillong'),
('Aizawl', 'Mizoram', 'MZ', FALSE, 'aizawl'),
('Kohima', 'Nagaland', 'NL', FALSE, 'kohima'),
('Itanagar', 'Arunachal Pradesh', 'AR', FALSE, 'itanagar'),
('Gangtok', 'Sikkim', 'SK', FALSE, 'gangtok'),
('Haridwar', 'Uttarakhand', 'UK', FALSE, 'haridwar'),
('Roorkee', 'Uttarakhand', 'UK', FALSE, 'roorkee'),
('Work From Home', 'Pan India', 'IN', FALSE, 'work-from-home');

-- ================================================================
-- INDUSTRIES
-- ================================================================
INSERT INTO industries (name, slug, is_popular, icon) VALUES
('BPO / Call Centre', 'bpo-call-centre', TRUE, '📞'),
('KPO / Analytics', 'kpo-analytics', FALSE, '📊'),
('IT / Software', 'it-software', TRUE, '💻'),
('ITES / Tech Support', 'ites-tech-support', TRUE, '🖥️'),
('Banking / Finance', 'banking-finance', TRUE, '🏦'),
('Insurance', 'insurance', FALSE, '🛡️'),
('NBFC / Microfinance', 'nbfc-microfinance', FALSE, '💰'),
('Healthcare / Hospital', 'healthcare-hospital', TRUE, '🏥'),
('Pharma / Biotech', 'pharma-biotech', FALSE, '💊'),
('Education / Training', 'education-training', TRUE, '📚'),
('Retail / E-commerce', 'retail-ecommerce', TRUE, '🛒'),
('FMCG / Consumer Goods', 'fmcg-consumer-goods', FALSE, '🛍️'),
('Manufacturing', 'manufacturing', FALSE, '🏭'),
('Automobile', 'automobile', FALSE, '🚗'),
('Construction / Real Estate', 'construction-real-estate', FALSE, '🏗️'),
('Logistics / Supply Chain', 'logistics-supply-chain', FALSE, '🚛'),
('Hospitality / Hotels', 'hospitality-hotels', FALSE, '🏨'),
('Food & Beverage', 'food-beverage', FALSE, '🍽️'),
('Telecom', 'telecom', FALSE, '📡'),
('Media / Entertainment', 'media-entertainment', FALSE, '🎬'),
('Textile / Garments', 'textile-garments', FALSE, '👗'),
('Agriculture / Farming', 'agriculture-farming', FALSE, '🌾'),
('Government / PSU', 'government-psu', FALSE, '🏛️'),
('NGO / Social Work', 'ngo-social-work', FALSE, '🤝'),
('Staffing / Recruitment', 'staffing-recruitment', FALSE, '👥'),
('Security Services', 'security-services', FALSE, '🔒'),
('Facility Management', 'facility-management', FALSE, '🏢'),
('Solar / Renewable Energy', 'solar-renewable-energy', FALSE, '☀️'),
('Aviation / Airlines', 'aviation-airlines', FALSE, '✈️'),
('Export / Import', 'export-import', FALSE, '🌐'),
('Printing / Publishing', 'printing-publishing', FALSE, '🖨️'),
('Jewellery / Gems', 'jewellery-gems', FALSE, '💎'),
('Chemical / Petrochemical', 'chemical-petrochemical', FALSE, '⚗️'),
('Electronics / Hardware', 'electronics-hardware', FALSE, '⚡'),
('Travel / Tourism', 'travel-tourism', FALSE, '🗺️'),
('Sports / Fitness', 'sports-fitness', FALSE, '💪'),
('Legal / Law Firm', 'legal-law-firm', FALSE, '⚖️'),
('Accounting / CA Firm', 'accounting-ca-firm', FALSE, '📋'),
('Architecture / Interior', 'architecture-interior', FALSE, '🏠'),
('Other', 'other', FALSE, '🔹');

-- ================================================================
-- JOB ROLES (150+ roles, Indian market)
-- ================================================================
-- BPO Roles
INSERT INTO job_roles (name, slug, industry_id, is_popular) VALUES
('Customer Care Executive', 'customer-care-executive', 1, TRUE),
('Telecaller', 'telecaller', 1, TRUE),
('BPO Associate', 'bpo-associate', 1, TRUE),
('Customer Support Executive', 'customer-support-executive', 1, TRUE),
('Quality Analyst', 'quality-analyst', 1, FALSE),
('Team Leader - BPO', 'team-leader-bpo', 1, FALSE),
('Assistant Manager - Operations', 'assistant-manager-operations', 1, FALSE),
('Inbound Customer Service', 'inbound-customer-service', 1, FALSE),
('Outbound Sales Executive', 'outbound-sales-executive', 1, TRUE),
('Chat Support Executive', 'chat-support-executive', 1, FALSE),
('Email Support Executive', 'email-support-executive', 1, FALSE),
('Voice Process Executive', 'voice-process-executive', 1, FALSE),
('Non-Voice Process Executive', 'non-voice-process-executive', 1, FALSE),
-- IT Roles
('Software Developer', 'software-developer', 3, TRUE),
('Web Developer', 'web-developer', 3, TRUE),
('Mobile App Developer', 'mobile-app-developer', 3, FALSE),
('React Developer', 'react-developer', 3, FALSE),
('Node.js Developer', 'nodejs-developer', 3, FALSE),
('Python Developer', 'python-developer', 3, FALSE),
('Java Developer', 'java-developer', 3, FALSE),
('Full Stack Developer', 'full-stack-developer', 3, TRUE),
('Data Analyst', 'data-analyst', 3, FALSE),
('Data Scientist', 'data-scientist', 3, FALSE),
('UI/UX Designer', 'ui-ux-designer', 3, FALSE),
('DevOps Engineer', 'devops-engineer', 3, FALSE),
('QA Engineer / Tester', 'qa-engineer-tester', 3, FALSE),
('IT Support Engineer', 'it-support-engineer', 4, FALSE),
('Network Engineer', 'network-engineer', 4, FALSE),
('System Administrator', 'system-administrator', 4, FALSE),
-- Sales Roles
('Sales Executive', 'sales-executive', NULL, TRUE),
('Field Sales Officer', 'field-sales-officer', NULL, TRUE),
('Business Development Executive', 'business-development-executive', NULL, TRUE),
('Sales Manager', 'sales-manager', NULL, FALSE),
('Area Sales Manager', 'area-sales-manager', NULL, FALSE),
('Territory Sales Manager', 'territory-sales-manager', NULL, FALSE),
('Relationship Manager', 'relationship-manager', NULL, FALSE),
('Insurance Advisor', 'insurance-advisor', 6, FALSE),
('Loan Officer', 'loan-officer', 5, FALSE),
-- Admin Roles
('Data Entry Operator', 'data-entry-operator', NULL, TRUE),
('Back Office Executive', 'back-office-executive', NULL, TRUE),
('Office Assistant', 'office-assistant', NULL, TRUE),
('Receptionist', 'receptionist', NULL, TRUE),
('Administrative Assistant', 'administrative-assistant', NULL, FALSE),
('Executive Assistant', 'executive-assistant', NULL, FALSE),
('Personal Assistant', 'personal-assistant', NULL, FALSE),
-- HR Roles
('HR Executive', 'hr-executive', NULL, FALSE),
('HR Manager', 'hr-manager', NULL, FALSE),
('Recruiter', 'recruiter', NULL, FALSE),
('Talent Acquisition Executive', 'talent-acquisition-executive', NULL, FALSE),
('Payroll Executive', 'payroll-executive', NULL, FALSE),
-- Accounting / Finance
('Accountant', 'accountant', NULL, TRUE),
('Accounts Executive', 'accounts-executive', NULL, TRUE),
('Senior Accountant', 'senior-accountant', NULL, FALSE),
('Finance Executive', 'finance-executive', NULL, FALSE),
('Audit Assistant', 'audit-assistant', NULL, FALSE),
('Tax Consultant', 'tax-consultant', NULL, FALSE),
-- Marketing
('Marketing Executive', 'marketing-executive', NULL, TRUE),
('Digital Marketing Executive', 'digital-marketing-executive', NULL, FALSE),
('Social Media Manager', 'social-media-manager', NULL, FALSE),
('Content Writer', 'content-writer', NULL, FALSE),
('SEO Executive', 'seo-executive', NULL, FALSE),
('Graphic Designer', 'graphic-designer', NULL, FALSE),
-- Healthcare
('Nurse', 'nurse', 7, TRUE),
('Staff Nurse', 'staff-nurse', 7, FALSE),
('Medical Representative', 'medical-representative', 8, FALSE),
('Pharmacist', 'pharmacist', 8, FALSE),
('Lab Technician', 'lab-technician', 7, FALSE),
('Radiologist Technician', 'radiologist-technician', 7, FALSE),
('Hospital Administrator', 'hospital-administrator', 7, FALSE),
-- Education
('Teacher', 'teacher', 9, TRUE),
('Faculty', 'faculty', 9, FALSE),
('Tutor', 'tutor', 9, FALSE),
('School Teacher', 'school-teacher', 9, FALSE),
('Counselor', 'counselor', 9, FALSE),
-- Retail
('Store Manager', 'store-manager', 11, FALSE),
('Sales Associate', 'sales-associate', 11, TRUE),
('Cashier', 'cashier', 11, FALSE),
('Visual Merchandiser', 'visual-merchandiser', 11, FALSE),
-- Logistics / Driver
('Delivery Boy', 'delivery-boy', 17, TRUE),
('Delivery Executive', 'delivery-executive', 17, TRUE),
('Driver', 'driver', NULL, TRUE),
('Warehouse Executive', 'warehouse-executive', 17, FALSE),
('Logistics Coordinator', 'logistics-coordinator', 17, FALSE),
-- Blue Collar / Skilled Trades
('Electrician', 'electrician', NULL, FALSE),
('Plumber', 'plumber', NULL, FALSE),
('Carpenter', 'carpenter', NULL, FALSE),
('Welder', 'welder', 14, FALSE),
('Fitter', 'fitter', 14, FALSE),
('Machinist', 'machinist', 14, FALSE),
('Supervisor - Production', 'supervisor-production', 14, FALSE),
-- Security
('Security Guard', 'security-guard', 26, TRUE),
('Security Supervisor', 'security-supervisor', 26, FALSE),
-- Hospitality
('Hotel Receptionist', 'hotel-receptionist', 18, FALSE),
('Food & Beverage Executive', 'food-beverage-executive', 19, FALSE),
('Chef', 'chef', 19, FALSE),
('Housekeeping Executive', 'housekeeping-executive', 18, FALSE),
('Steward', 'steward', 19, FALSE),
-- Other Popular
('Civil Engineer', 'civil-engineer', 16, FALSE),
('Mechanical Engineer', 'mechanical-engineer', 14, FALSE),
('Electrical Engineer', 'electrical-engineer', 14, FALSE),
('Project Manager', 'project-manager', NULL, FALSE),
('Operations Manager', 'operations-manager', NULL, FALSE),
('Branch Manager', 'branch-manager', NULL, FALSE),
('Legal Executive', 'legal-executive', NULL, FALSE),
('Company Secretary', 'company-secretary', NULL, FALSE),
('Fresher / Trainee', 'fresher-trainee', NULL, TRUE),
('Work From Home Executive', 'work-from-home-executive', NULL, FALSE);

-- ================================================================
-- SKILLS
-- ================================================================
INSERT INTO skills (name, slug, category) VALUES
-- Communication
('English Communication', 'english-communication', 'communication'),
('Hindi Communication', 'hindi-communication', 'communication'),
('Telugu Communication', 'telugu-communication', 'communication'),
('Tamil Communication', 'tamil-communication', 'communication'),
('Kannada Communication', 'kannada-communication', 'communication'),
('Malayalam Communication', 'malayalam-communication', 'communication'),
('Marathi Communication', 'marathi-communication', 'communication'),
-- Computer
('MS Office', 'ms-office', 'computer'),
('MS Excel', 'ms-excel', 'computer'),
('MS Word', 'ms-word', 'computer'),
('Typing', 'typing', 'computer'),
('Internet', 'internet', 'computer'),
('Tally', 'tally', 'computer'),
('Email / Outlook', 'email-outlook', 'computer'),
('CRM Software', 'crm-software', 'computer'),
('ERP Software', 'erp-software', 'computer'),
-- Tech
('JavaScript', 'javascript', 'tech'),
('Python', 'python', 'tech'),
('Java', 'java', 'tech'),
('React.js', 'reactjs', 'tech'),
('Node.js', 'nodejs', 'tech'),
('SQL', 'sql', 'tech'),
('HTML/CSS', 'html-css', 'tech'),
('Android Development', 'android-development', 'tech'),
-- BPO specific
('Customer Handling', 'customer-handling', 'bpo'),
('Complaint Resolution', 'complaint-resolution', 'bpo'),
('Inbound Calling', 'inbound-calling', 'bpo'),
('Outbound Calling', 'outbound-calling', 'bpo'),
('Chat Support', 'chat-support', 'bpo'),
-- Sales
('Cold Calling', 'cold-calling', 'sales'),
('Lead Generation', 'lead-generation', 'sales'),
('B2B Sales', 'b2b-sales', 'sales'),
('B2C Sales', 'b2c-sales', 'sales'),
('Field Sales', 'field-sales', 'sales'),
('Target Achievement', 'target-achievement', 'sales'),
-- Finance
('Accounts Payable', 'accounts-payable', 'finance'),
('Accounts Receivable', 'accounts-receivable', 'finance'),
('GST Filing', 'gst-filing', 'finance'),
('Income Tax', 'income-tax', 'finance'),
('Tally Prime', 'tally-prime', 'finance'),
-- Other
('Driving License (2-Wheeler)', 'driving-license-2wheeler', 'other'),
('Driving License (4-Wheeler)', 'driving-license-4wheeler', 'other'),
('First Aid', 'first-aid', 'other'),
('Social Media Marketing', 'social-media-marketing', 'marketing'),
('Content Writing', 'content-writing', 'marketing'),
('SEO', 'seo', 'marketing'),
('Graphic Design', 'graphic-design', 'design'),
('Adobe Photoshop', 'adobe-photoshop', 'design'),
('Canva', 'canva', 'design');
```

---

## PART 5 — PHASE-BY-PHASE AGENT COMMANDS

> Copy each phase block **verbatim** to your AI coding agent. Do not modify.

---

### ═══ PHASE 1: REPOSITORY & DEPENDENCIES ═══

```
You are building a job portal called DesiJobs.in using Next.js 14, TypeScript, Tailwind CSS, and Supabase.

TASK: Set up the project from scratch with the exact commands below. Execute them in order.

STEP 1 - Create Next.js project:
Run: npx create-next-app@latest desijobs --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
Then cd into desijobs directory.

STEP 2 - Install dependencies (exact versions):
Run:
npm install @supabase/supabase-js@2 @supabase/ssr@0 \
  @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-checkbox \
  @radix-ui/react-tabs @radix-ui/react-toast @radix-ui/react-avatar \
  @radix-ui/react-dropdown-menu @radix-ui/react-label @radix-ui/react-separator \
  class-variance-authority clsx tailwind-merge lucide-react \
  react-hook-form @hookform/resolvers zod \
  date-fns slugify \
  @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

Run:
npm install -D @types/node

STEP 3 - Create the .env.local file with these placeholder values (user will fill them):
Create file .env.local with:
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_SITE_URL=https://desijobs.in
CF_R2_ENDPOINT=your_r2_endpoint_here
CF_R2_ACCESS_KEY_ID=your_r2_access_key_here
CF_R2_SECRET_ACCESS_KEY=your_r2_secret_here
CF_R2_BUCKET_NAME=desijobs-uploads
BREVO_API_KEY=your_brevo_api_key_here

STEP 4 - Create tailwind.config.ts extending colors. Replace the entire tailwind.config.ts with:

import type { Config } from "tailwindcss";
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        surface: "#f9f7f4",
        "surface-card": "#ffffff",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

STEP 5 - Verify by running: npm run build (expect success, maybe some TypeScript warnings OK)
Report back exactly what errors occurred, if any.
```

---

### ═══ PHASE 2: SUPABASE CLIENT SETUP ═══

```
You are continuing to build DesiJobs.in. Project is already created. Now set up Supabase clients.

Create these files exactly:

FILE 1: lib/supabase/client.ts
---
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

FILE 2: lib/supabase/server.ts
---
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}

FILE 3: lib/supabase/admin.ts (server-only, uses service role)
---
import { createClient } from "@supabase/supabase-js";

export const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

FILE 4: middleware.ts (in root, not lib/)
---
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protected routes
  const protectedPaths = ["/dashboard", "/profile", "/applications",
    "/post-job", "/my-jobs", "/saved-jobs"];
  const isProtected = protectedPaths.some(p =>
    request.nextUrl.pathname.startsWith(p)
  );

  if (isProtected && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

FILE 5: lib/supabase/types.ts
---
export type UserType = "seeker" | "employer";

export type JobType =
  | "full_time" | "part_time" | "work_from_home"
  | "internship" | "contract" | "freelance";

export type ApplicationStatus =
  | "applied" | "viewed" | "shortlisted"
  | "interview_scheduled" | "selected" | "rejected" | "withdrawn";

export interface City {
  id: number; name: string; state: string; state_code: string;
  is_metro: boolean; slug: string;
}

export interface Industry {
  id: number; name: string; slug: string;
  description: string | null; icon: string | null; is_popular: boolean;
}

export interface JobRole {
  id: number; name: string; slug: string;
  industry_id: number | null; is_popular: boolean;
}

export interface Job {
  id: string; employer_id: string; company_id: string;
  title: string; role_id: number | null; industry_id: number | null;
  city_id: number | null; locality: string | null;
  job_type: JobType; experience_min: number; experience_max: number | null;
  salary_min: number | null; salary_max: number | null;
  description: string; requirements: string | null;
  openings: number; is_remote: boolean; is_urgent: boolean;
  status: string; application_count: number; view_count: number;
  slug: string; created_at: string; expires_at: string;
  // Joined
  cities?: City; industries?: Industry; job_roles?: JobRole;
  companies?: { company_name: string; logo_url: string | null; is_verified: boolean };
}

export interface Application {
  id: string; job_id: string; seeker_id: string;
  status: ApplicationStatus; cover_letter: string | null;
  created_at: string; updated_at: string;
  jobs?: Job;
}

After creating all files, run: npx tsc --noEmit
Report any TypeScript errors found.
```

---

### ═══ PHASE 3: STATIC DATA FILES ═══

```
You are continuing to build DesiJobs.in. Now create the static data files used throughout the app.
These are TypeScript files that export arrays. They load instantly with no DB queries.

FILE 1: lib/data/salary-brackets.ts
---
export const SALARY_BRACKETS = [
  { label: "₹8,000 – ₹12,000", min: 8000, max: 12000 },
  { label: "₹12,000 – ₹15,000", min: 12000, max: 15000 },
  { label: "₹15,000 – ₹20,000", min: 15000, max: 20000 },
  { label: "₹20,000 – ₹25,000", min: 20000, max: 25000 },
  { label: "₹25,000 – ₹35,000", min: 25000, max: 35000 },
  { label: "₹35,000 – ₹50,000", min: 35000, max: 50000 },
  { label: "₹50,000 – ₹75,000", min: 50000, max: 75000 },
  { label: "₹75,000 – ₹1,00,000", min: 75000, max: 100000 },
  { label: "Above ₹1,00,000", min: 100000, max: null },
];

export const EXPERIENCE_OPTIONS = [
  { label: "Fresher (0 years)", value: 0 },
  { label: "1 year", value: 1 },
  { label: "2 years", value: 2 },
  { label: "3 years", value: 3 },
  { label: "4 years", value: 4 },
  { label: "5 years", value: 5 },
  { label: "6–8 years", value: 7 },
  { label: "9–12 years", value: 10 },
  { label: "12+ years", value: 13 },
];

export const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full Time",
  part_time: "Part Time",
  work_from_home: "Work From Home",
  internship: "Internship",
  contract: "Contract",
  freelance: "Freelance",
};

export const EDUCATION_LEVELS = [
  "10th Pass",
  "12th Pass",
  "ITI / Diploma",
  "Graduate (Any)",
  "B.E. / B.Tech",
  "B.Com",
  "B.Sc",
  "B.A.",
  "BBA / BBM",
  "MBA / PGDM",
  "M.Tech",
  "CA / CS / ICWA",
  "PhD / Doctorate",
  "Any Graduate",
  "Any Post Graduate",
];

export const GENDER_OPTIONS = [
  { label: "Any", value: "any" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export const SHIFT_OPTIONS = [
  { label: "Any Shift", value: "any" },
  { label: "Morning Shift", value: "morning" },
  { label: "Evening Shift", value: "evening" },
  { label: "Night Shift", value: "night" },
  { label: "Rotational Shift", value: "rotational" },
];

export const INDIAN_LANGUAGES = [
  "English", "Hindi", "Telugu", "Tamil", "Kannada",
  "Malayalam", "Marathi", "Bengali", "Gujarati", "Punjabi",
  "Odia", "Urdu", "Assamese", "Maithili", "Sanskrit",
  "Konkani", "Manipuri", "Nepali", "Bodo", "Santali",
];

export const COMPANY_SIZES = [
  "1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"
];

FILE 2: lib/data/seo-content.ts
(Templates for generating SEO meta descriptions for auto-generated pages)
---
export function getCityJobsMetadata(city: string) {
  return {
    title: `Jobs in ${city} | Latest ${city} Job Vacancies 2024 – DesiJobs.in`,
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

After creating all files, run: npx tsc --noEmit and report results.
```

---

### ═══ PHASE 4: CORE UI COMPONENTS ═══

```
You are continuing to build DesiJobs.in. Now create the core reusable UI components.
Design philosophy: Clean, minimal, warm (orange brand color), mobile-first, functional.
Import Google Fonts: Inter (body) + Plus Jakarta Sans (headings) via Next.js font system.

FILE 1: app/layout.tsx (root layout with fonts + global structure)
---
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DesiJobs.in – Free Job Search in India | Find Jobs & Hire Talent",
    template: "%s | DesiJobs.in",
  },
  description: "India's free job portal. Find jobs in BPO, IT, Sales, Banking & more. Post jobs free. No subscription needed.",
  metadataBase: new URL("https://desijobs.in"),
  openGraph: {
    siteName: "DesiJobs.in",
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: "ADD_AFTER_DOMAIN_VERIFIED",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="bg-surface font-sans text-gray-900 antialiased">
        <div className="min-h-screen flex flex-col">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}

FILE 2: components/layout/Navbar.tsx
---
Create a clean navbar with:
- Logo "DesiJobs.in" (brand orange color, Plus Jakarta Sans font, bold)
- Navigation links: Find Jobs | Post a Job (highlighted in orange)
- Auth links: Login | Register (or user avatar dropdown if logged in)
- Mobile: hamburger menu that opens a full slide-over drawer
- Use Lucide icons: Search, Briefcase, User, Menu, X
- On scroll: add subtle shadow
- The navbar must be sticky top-0 z-50 with bg-white

FILE 3: components/layout/Footer.tsx
---
Create a footer with 5 columns:
Column 1: Logo + tagline "India's free job portal" + copyright
Column 2: "Jobs by City" – list 10 metro links (e.g., /jobs/in-mumbai)
Column 3: "Jobs by Industry" – list 8 popular industry links
Column 4: "Jobs by Role" – list 8 popular role links
Column 5: "Company" – About, Contact, Blog, Privacy Policy, Terms

Below: thin line + "© 2024 DesiJobs.in | Made in India 🇮🇳 | 100% Free"
Use warm gray background (#f3f0eb), orange hover on links.

FILE 4: components/jobs/JobCard.tsx
---
Create a job card component accepting a Job object with these visual elements:
- Company logo (or placeholder icon with company initial)
- Company name + Verified badge (if is_verified)
- Job title (bold, dark)
- Location (city name + pin icon)
- Job type badge (Full Time = blue, WFH = green, Part Time = yellow, etc.)
- Salary range (if provided, in ₹ format like "₹15,000 – ₹25,000/month")
- Experience required ("Fresher" or "2–5 years")
- "Urgent Hiring" badge if is_urgent = true
- Application count (subtle: "42 applied")
- Time since posted (e.g., "2 days ago")
- "Apply Now" button (orange, full width on mobile)
- Save/bookmark icon button (top right)
- Click on card = navigate to /jobs/[slug]

Make it look like a proper mobile-first card with subtle shadow and hover state.

FILE 5: components/jobs/JobSearchBar.tsx
---
Create the main search bar component with:
- Keyword input (placeholder: "Job title, skill, company")
- City selector dropdown (searchable, loads from cities array)
- "Search Jobs" button (orange)
- On mobile: stacked vertically
- On desktop: horizontal row
- Props: onSearch(keyword: string, citySlug: string) => void
- Show popular searches below: "Customer Care Hyderabad", "Data Entry Delhi", "WFH Jobs", "Fresher Jobs"

After creating all component files, verify: npx tsc --noEmit
```

---

### ═══ PHASE 5: AUTHENTICATION ═══

```
You are continuing to build DesiJobs.in. Now build the authentication flow.
Supabase Auth handles OTP + Google OAuth.

IMPORTANT RULES:
1. After login, check user_type in the users table. If not set (new user), redirect to /onboarding
2. Employers go to /employer/dashboard, Seekers go to /seeker/dashboard
3. Use phone OTP as primary (Indian users prefer phone) with email as fallback
4. Never store passwords manually — Supabase handles all of this

FILE 1: app/(auth)/login/page.tsx
---
Build a login page with:
- Tab toggle: "Phone OTP" | "Email OTP"
- Phone tab: Indian phone input (+91 prefix) → "Send OTP" → 6-digit OTP input → "Verify"
- Email tab: Email input → "Send Magic Link"
- "Continue with Google" button (Google OAuth)
- Terms notice: "By continuing, you agree to our Terms and Privacy Policy"
- "Don't have an account? Register here"

Use Supabase auth:
- Phone OTP: supabase.auth.signInWithOtp({ phone: '+91' + phone })
- Verify: supabase.auth.verifyOtp({ phone, token, type: 'sms' })
- Google: supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: '/auth/callback' } })

FILE 2: app/(auth)/register/page.tsx
---
Step 1: Choose account type
- Two large cards side by side:
  Card A: "I'm Looking for a Job" (briefcase icon) → user_type = 'seeker'
  Card B: "I Want to Hire" (building icon) → user_type = 'employer'
Step 2: Same OTP form as login
Step 3: Basic info form (full_name + city for seekers, company_name for employers)

After registration, create row in users table via Server Action.

FILE 3: app/auth/callback/route.ts
---
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Check if user record exists, if not create it (Google OAuth new users)
        const { data: existingUser } = await supabase
          .from("users").select("user_type").eq("id", user.id).single();
        if (!existingUser) {
          return NextResponse.redirect(`${origin}/onboarding`);
        }
        const redirectTo = existingUser.user_type === "employer"
          ? "/employer/dashboard" : "/seeker/dashboard";
        return NextResponse.redirect(`${origin}${redirectTo}`);
      }
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}

FILE 4: app/onboarding/page.tsx
---
Simple page that asks:
"Are you looking for a job or hiring?"
Two buttons → sets user_type in users table → redirects to appropriate dashboard.

FILE 5: lib/actions/auth.ts (Server Actions)
---
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createUserRecord(
  userId: string,
  userType: "seeker" | "employer",
  fullName: string,
  phone?: string
) {
  const supabase = createClient();
  const { error } = await supabase.from("users").upsert({
    id: userId,
    user_type: userType,
    full_name: fullName,
    phone: phone ?? null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);

  // Create empty profile based on type
  if (userType === "seeker") {
    await supabase.from("seeker_profiles").upsert({ id: userId });
  }
  revalidatePath("/");
}

After creating all files, run: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 6: JOB SEARCH & LISTINGS ═══

```
You are continuing to build DesiJobs.in. Now build the job search and listing pages.
These are the MOST IMPORTANT pages for user experience AND SEO.

CRITICAL PERFORMANCE RULES:
1. Job listings page must use Server Components for initial load
2. Filtering must use URL search params (not state) so pages are shareable + indexable
3. Use Next.js unstable_cache for DB queries with 60-second revalidation
4. Select only needed columns, never SELECT *
5. Pagination: 20 jobs per page using cursor-based pagination

FILE 1: lib/actions/jobs.ts (Server-side job queries)
---
"use server";
import { createClient } from "@/lib/supabase/server";
import { unstable_cache } from "next/cache";

// Fetch jobs with filters — used by search and SEO pages
export const getJobs = unstable_cache(
  async (params: {
    keyword?: string;
    citySlug?: string;
    industrySlug?: string;
    roleSlug?: string;
    jobType?: string;
    experienceMax?: number;
    salaryMin?: number;
    isRemote?: boolean;
    page?: number;
  }) => {
    const supabase = createClient();
    const PAGE_SIZE = 20;
    const offset = ((params.page || 1) - 1) * PAGE_SIZE;

    let query = supabase
      .from("jobs")
      .select(`
        id, title, job_type, locality, salary_min, salary_max,
        experience_min, experience_max, is_remote, is_urgent,
        application_count, created_at, slug,
        cities!inner(name, slug),
        industries(name, slug),
        companies(company_name, logo_url, is_verified)
      `)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);

    if (params.citySlug && params.citySlug !== "all") {
      query = query.eq("cities.slug", params.citySlug);
    }
    if (params.industrySlug) {
      query = query.eq("industries.slug", params.industrySlug);
    }
    if (params.jobType) {
      query = query.eq("job_type", params.jobType);
    }
    if (params.isRemote) {
      query = query.eq("is_remote", true);
    }
    if (params.salaryMin) {
      query = query.gte("salary_min", params.salaryMin);
    }
    if (params.keyword) {
      query = query.textSearch(
        "fts",
        params.keyword.split(" ").join(" & "),
        { config: "english" }
      );
    }

    const { data, error, count } = await query;
    if (error) { console.error(error); return { jobs: [], count: 0 }; }
    return { jobs: data || [], count: count || 0 };
  },
  ["jobs-list"],
  { revalidate: 60, tags: ["jobs"] }
);

// Get single job by slug
export const getJobBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select(`
        *,
        cities(name, state, slug),
        industries(name, slug, icon),
        job_roles(name, slug),
        companies(company_name, logo_url, description, website, is_verified, company_size, founded_year),
        job_skills(is_required, skills(name, slug))
      `)
      .eq("slug", slug)
      .eq("status", "active")
      .single();

    if (error) return null;
    return data;
  },
  ["job-detail"],
  { revalidate: 300, tags: ["jobs"] }
);

// Get job counts per city (for SEO pages)
export const getJobCountPerCity = unstable_cache(
  async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("jobs")
      .select("city_id, cities(name, slug)")
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString());
    
    const counts: Record<string, { name: string; slug: string; count: number }> = {};
    data?.forEach(job => {
      const city = (job.cities as any);
      if (city) {
        if (!counts[city.slug]) counts[city.slug] = { ...city, count: 0 };
        counts[city.slug].count++;
      }
    });
    return Object.values(counts).sort((a, b) => b.count - a.count);
  },
  ["job-count-per-city"],
  { revalidate: 3600, tags: ["jobs"] }
);

FILE 2: app/jobs/page.tsx (Main search page - SERVER COMPONENT)
---
Build the main /jobs page as a Server Component.
- It reads searchParams from URL: ?q=keyword&city=hyderabad&type=full_time&page=1
- Calls getJobs() with those params server-side
- Renders a two-column layout:
  LEFT: Filters sidebar (city, job type, industry, salary, experience, remote toggle)
  RIGHT: Job list (JobCard components) + pagination
- On mobile: filters collapse into a bottom sheet triggered by "Filter" button
- Show job count: "1,248 jobs found in Hyderabad"
- Each filter change updates the URL (use router.push with new searchParams)

FILE 3: app/jobs/[slug]/page.tsx (Job detail page - SERVER COMPONENT)
---
Build the job detail page. This is critical for SEO.

generateMetadata function: return {
  title: `${job.title} at ${company.company_name} in ${city.name}`,
  description: first 160 chars of job.description,
  openGraph: { type: "article", ... }
}

generateStaticParams: return [] (dynamic, not pre-generated — too many jobs)

Page layout:
- Breadcrumb: Home > Jobs > [City] > [Job Title]
- Left column (2/3): Job title, company, location, salary, experience, description
  - "Apply Now" sticky bar on mobile bottom
  - Full requirements and benefits sections
  - "Share this job" (WhatsApp share link)
- Right column (1/3):
  - Apply card (sticky on desktop)
  - Company info box
  - "Similar Jobs" (3 jobs from same city/industry)

Apply flow:
- If not logged in: redirect to /login?next=/jobs/[slug]
- If logged in as seeker: show cover letter textarea + "Submit Application" button
- If already applied: show "Applied on [date]" badge
- Track view_count on page load via a separate API route (non-blocking)

FILE 4: app/api/jobs/view/route.ts (Track job views without blocking page render)
---
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { jobId } = await req.json();
  if (!jobId) return NextResponse.json({ ok: false });
  const supabase = createClient();
  await supabase.rpc("increment_view_count", { job_id: jobId });
  return NextResponse.json({ ok: true });
}
// Also create the RPC function in Supabase:
// CREATE OR REPLACE FUNCTION increment_view_count(job_id uuid)
// RETURNS void AS $$
// BEGIN UPDATE jobs SET view_count = view_count + 1 WHERE id = job_id; END;
// $$ LANGUAGE plpgsql SECURITY DEFINER;

After creating all files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 7: SEO AUTO-GENERATION SYSTEM ═══

```
You are continuing to build DesiJobs.in. This phase builds the SEO system.
This is the most critical phase for organic traffic. DO NOT SKIP ANY STEP.

The goal is to generate THOUSANDS of indexed pages:
- /jobs/in-[city] for all 85 cities = 85 pages
- /jobs/[industry]-jobs for all 40 industries = 40 pages  
- /jobs/in-[city]/[industry] for top combinations = 850 pages
- Total: ~1000+ SEO pages, all auto-generated

RULE: Every SEO page must have:
1. Unique <title> tag
2. Unique meta description (max 160 chars)
3. H1 tag
4. Intro paragraph (unique per page)
5. JobList component showing real jobs
6. FAQ section (3-5 questions, auto-generated based on city/industry)
7. Schema.org ItemList structured data

FILE 1: app/jobs/in-[city]/page.tsx (Jobs by City SEO page)
---
import { Metadata } from "next";
import { getCityJobsMetadata } from "@/lib/data/seo-content";
import { getJobs, getJobCountPerCity } from "@/lib/actions/jobs";
// ... import cities from seed data

// Pre-generate for all cities at build time
export async function generateStaticParams() {
  // Import all city slugs from static data
  return CITIES.map(city => ({ city: city.slug }));
}

export async function generateMetadata({ params }: { params: { city: string } }): Promise<Metadata> {
  const city = CITIES.find(c => c.slug === params.city);
  if (!city) return {};
  const meta = getCityJobsMetadata(city.name);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `https://desijobs.in/jobs/in-${city.slug}` },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `https://desijobs.in/jobs/in-${city.slug}`,
    },
  };
}

export default async function CityJobsPage({ params }: { params: { city: string } }) {
  const city = CITIES.find(c => c.slug === params.city);
  if (!city) notFound();
  
  const meta = getCityJobsMetadata(city.name);
  const { jobs, count } = await getJobs({ citySlug: city.slug });

  // Build FAQ schema
  const faqs = [
    { q: `What types of jobs are available in ${city.name}?`, a: `DesiJobs.in lists full-time, part-time, work from home, and internship jobs in ${city.name} across industries like BPO, IT, Banking, Sales, Healthcare and more.` },
    { q: `How do I apply for jobs in ${city.name} on DesiJobs.in?`, a: `Register for free, complete your profile, search for ${city.name} jobs, and apply with one click. No subscription or payment needed.` },
    { q: `Are there fresher jobs available in ${city.name}?`, a: `Yes! Many employers on DesiJobs.in specifically hire freshers in ${city.name}. Filter by "0 years experience" to find suitable openings.` },
  ];

  return (
    <>
      {/* Schema.org structured data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": meta.h1,
        "url": `https://desijobs.in/jobs/in-${city.slug}`,
        "description": meta.description,
        "numberOfItems": count,
        "itemListElement": jobs.slice(0, 10).map((job, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "item": {
            "@type": "JobPosting",
            "title": job.title,
            "url": `https://desijobs.in/jobs/${job.slug}`,
          }
        }))
      })}} />
      
      {/* FAQ Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(faq => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": { "@type": "Answer", "text": faq.a }
        }))
      })}} />

      <main>
        <section className="bg-brand-600 text-white py-12">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl font-display font-bold">{meta.h1}</h1>
            <p className="mt-2 text-brand-100">{count.toLocaleString()} active job openings</p>
            <p className="mt-4 max-w-2xl text-sm text-brand-100">{meta.intro}</p>
          </div>
        </section>

        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="container mx-auto px-4 py-2 text-sm text-gray-500">
          <span><a href="/">Home</a> › <a href="/jobs">Jobs</a> › Jobs in {city.name}</span>
        </nav>

        {/* Industry quick links for this city */}
        <section className="container mx-auto px-4 py-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Browse by Industry in {city.name}:</p>
          <div className="flex flex-wrap gap-2">
            {TOP_INDUSTRIES.map(ind => (
              <a key={ind.slug} href={`/jobs/in-${city.slug}/${ind.slug}`}
                className="text-xs bg-white border border-gray-200 rounded-full px-3 py-1 hover:border-brand-500 hover:text-brand-600 transition-colors">
                {ind.name}
              </a>
            ))}
          </div>
        </section>

        {/* Job listings */}
        <section className="container mx-auto px-4 py-6">
          {jobs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              No active jobs in {city.name} right now. <a href="/jobs" className="text-brand-600">Browse all jobs →</a>
            </div>
          ) : (
            <div className="grid gap-4">
              {jobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <h2 className="text-xl font-display font-semibold mb-4">Frequently Asked Questions</h2>
          {faqs.map((faq, i) => (
            <details key={i} className="border-b py-3">
              <summary className="font-medium cursor-pointer">{faq.q}</summary>
              <p className="mt-2 text-gray-600 text-sm">{faq.a}</p>
            </details>
          ))}
        </section>
      </main>
    </>
  );
}
// Set revalidate to 1 hour
export const revalidate = 3600;

FILE 2: app/jobs/in-[city]/[industry]/page.tsx (City + Industry combination pages)
---
Same pattern as above but for city+industry combination.
generateStaticParams: generate for top 10 industries × all cities = 850 pages
Each page title: "[Industry] Jobs in [City]"
Each page shows jobs filtered by BOTH city and industry.
revalidate = 3600

FILE 3: app/jobs/[role]-jobs/page.tsx (Jobs by Role pages)
---
Route: /jobs/data-entry-jobs, /jobs/customer-care-jobs, etc.
generateStaticParams: generate for all 100+ job roles
Each shows jobs for that role across all cities.
revalidate = 3600

FILE 4: app/sitemap.ts (Dynamic XML Sitemap)
---
import { MetadataRoute } from "next";
// Import CITIES, INDUSTRIES, JOB_ROLES from static data

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE_URL = "https://desijobs.in";
  const now = new Date();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/jobs`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE_URL}/post-job`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/register`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/companies`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  // City pages
  const cityPages: MetadataRoute.Sitemap = CITIES.map(city => ({
    url: `${BASE_URL}/jobs/in-${city.slug}`,
    lastModified: now,
    changeFrequency: "hourly" as const,
    priority: city.is_metro ? 0.9 : 0.8,
  }));

  // Industry pages
  const industryPages: MetadataRoute.Sitemap = INDUSTRIES.map(ind => ({
    url: `${BASE_URL}/jobs/${ind.slug}-jobs`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: ind.is_popular ? 0.85 : 0.75,
  }));

  // City + Industry combination pages
  const TOP_CITIES = CITIES.filter(c => c.is_metro).slice(0, 20);
  const TOP_INDUSTRIES_LIST = INDUSTRIES.filter(i => i.is_popular);
  const comboPages: MetadataRoute.Sitemap = TOP_CITIES.flatMap(city =>
    TOP_INDUSTRIES_LIST.map(ind => ({
      url: `${BASE_URL}/jobs/in-${city.slug}/${ind.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7,
    }))
  );

  // Role pages
  const rolePages: MetadataRoute.Sitemap = JOB_ROLES.map(role => ({
    url: `${BASE_URL}/jobs/${role.slug}-jobs`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: role.is_popular ? 0.8 : 0.65,
  }));

  // Individual job pages (fetch active jobs)
  const supabase = createClient();
  const { data: activeJobs } = await supabase
    .from("jobs")
    .select("slug, updated_at")
    .eq("status", "active")
    .gt("expires_at", now.toISOString())
    .order("created_at", { ascending: false })
    .limit(5000); // Sitemap limit per file is ~50k URLs

  const jobPages: MetadataRoute.Sitemap = (activeJobs || []).map(job => ({
    url: `${BASE_URL}/jobs/${job.slug}`,
    lastModified: new Date(job.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...cityPages,
    ...industryPages,
    ...comboPages,
    ...rolePages,
    ...jobPages,
  ];
}

FILE 5: app/robots.ts
---
import { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/seeker/", "/employer/", "/api/",
          "/onboarding", "/login", "/register",
        ],
      },
    ],
    sitemap: "https://desijobs.in/sitemap.xml",
    host: "https://desijobs.in",
  };
}

After creating all files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 8: JOB POSTING (EMPLOYER) ═══

```
You are continuing to build DesiJobs.in. Now build the job posting flow for employers.

FILE 1: app/(employer)/post-job/page.tsx
---
Build a multi-step job posting form. 3 steps with progress bar at top.

STEP 1: Job Basics
- Job Title* (text, max 100 chars)
- Industry* (searchable select from industries list)
- Job Role* (searchable select, filtered by selected industry)
- Job Type* (radio: Full Time / Part Time / Work From Home / Internship / Contract)
- City* (searchable select from cities list) — disable if WFH selected
- Locality (text, optional — e.g., "Hitech City, Madhapur")
- Number of Openings (number, default 1)

STEP 2: Requirements & Compensation
- Experience Required: Min / Max dropdowns (0 = Fresher)
- Monthly Salary: Min / Max (with "Don't want to disclose" checkbox)
- Education Required (select from EDUCATION_LEVELS)
- Gender Preference (Any / Male / Female)
- Shift Type (Any / Morning / Evening / Night / Rotational)
- Languages Required (multi-select from INDIAN_LANGUAGES)
- Skills Required (multi-select typeahead from skills list)
- Is Remote? (toggle)
- Is Urgent? (toggle — shows "Urgent Hiring" badge on card)

STEP 3: Job Description & Contact
- Job Description* (textarea, min 100 chars, max 3000)
  - Include prompt: "Describe the role, responsibilities, and what a typical day looks like"
- Requirements / Qualifications (textarea, optional)
- Benefits / Perks (textarea, optional — e.g., "PF, ESI, Mobile Reimbursement")
- Application Instructions (optional — e.g., "Call HR at 9xxxxxx")
- Contact Email (pre-filled from user email, toggleable)
- Contact Phone (pre-filled from user phone, toggleable)
- Contact WhatsApp (optional)
- Show Contact Details? (toggle)

Submit: Server Action that inserts into jobs table, revalidates /jobs path.

VALIDATION: Use zod schema. All required fields must be non-empty before allowing next step.

FILE 2: lib/actions/employer.ts (Server Actions for employers)
---
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function postJob(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Verify user is employer
  const { data: userData } = await supabase
    .from("users").select("user_type").eq("id", user.id).single();
  if (userData?.user_type !== "employer") throw new Error("Not an employer");

  // Parse and validate all fields from formData
  // Insert into jobs table
  // revalidateTag("jobs")
  // return { success: true, slug: newJob.slug }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: string
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Verify this application belongs to employer's job
  const { data: app } = await supabase
    .from("applications")
    .select("job_id, jobs(employer_id)")
    .eq("id", applicationId)
    .single();
  
  const jobEmployerId = (app?.jobs as any)?.employer_id;
  if (jobEmployerId !== user.id) throw new Error("Unauthorized");

  await supabase.from("applications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", applicationId);

  // TODO: Send notification to applicant
  revalidatePath(`/employer/applicants`);
}

FILE 3: app/(employer)/applicants/[jobId]/page.tsx
---
Build the applicant management dashboard for a specific job.
- Header: Job title, city, posted date, total applications count
- Tabs: All | Applied | Shortlisted | Interview | Selected | Rejected
- Each applicant card shows:
  - Name, location, experience years
  - Education level
  - Profile completion score (progress bar)
  - Application date
  - Current status badge
  - Action buttons: View Resume (opens in new tab) | Shortlist | Interview | Select | Reject
  - WhatsApp button (opens wa.me/+91XXXXXXXXXX link)
- Download CSV button: exports all applicants for this job
- Server Component with streaming

After creating files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 9: SEEKER DASHBOARD ═══

```
You are continuing to build DesiJobs.in. Build the job seeker dashboard and profile.

FILE 1: app/(seeker)/dashboard/page.tsx
---
Left sidebar navigation:
- My Dashboard
- My Profile
- My Applications
- Saved Jobs
- Job Alerts
- Settings

Dashboard page shows:
- Profile completion card (percentage bar, with "improve your profile" tips)
- Recent Applications (last 5, with status badges)
- Recommended Jobs (5 jobs based on seeker's city + industry from profile)
- "Your profile has been viewed X times this week" (if employer views)
- Quick search bar

FILE 2: app/(seeker)/profile/page.tsx
---
Full profile editor. Sections with "Edit" button per section:

Section 1: Basic Info
- Full Name, Phone, WhatsApp, City, Preferred Language
- Profile Photo upload (compress to WebP 200x200 before upload to R2)
- Headline (short tagline like "Customer Care Executive with 3 years experience")

Section 2: Career Preferences
- Current Job Type, Expected Salary Range
- Open to Remote, Open to Relocation
- Notice Period, Shift Preference
- Languages Known (checkboxes)

Section 3: Work Experience
- Add experience entries (company, title, duration, description)
- Mark as "Currently working here"

Section 4: Education
- Add education entries

Section 5: Skills
- Tag-style skill selector
- Searchable dropdown from skills list

Section 6: Resume
- Upload PDF button (max 2MB, upload to R2)
- Show current resume filename + upload date
- Download link

Profile Completion Score logic (calculate client side):
+10 = photo uploaded
+15 = headline added
+15 = at least 1 work experience
+15 = at least 1 education entry
+15 = at least 3 skills
+15 = resume uploaded
+15 = expected salary set

FILE 3: app/(seeker)/applications/page.tsx
---
Application tracker table/card list.
- Columns: Job Title, Company, Applied On, Status
- Status badges with colors:
  Applied = gray, Viewed = blue, Shortlisted = yellow, Interview = purple, Selected = green, Rejected = red
- "Withdraw Application" action on 'applied' status
- Click row = opens job detail in right panel
- Filter by status tabs

After creating files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 10: R2 FILE UPLOAD ═══

```
You are continuing to build DesiJobs.in. Set up Cloudflare R2 for file storage.
R2 has NO egress fees (unlike AWS S3). Free tier: 10GB storage, 10M reads/month.

FILE 1: lib/r2/upload.ts
---
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const R2 = new S3Client({
  region: "auto",
  endpoint: process.env.CF_R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.CF_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CF_R2_SECRET_ACCESS_KEY!,
  },
});

export async function uploadResume(
  file: Buffer,
  userId: string,
  filename: string
): Promise<string> {
  const key = `resumes/${userId}/${Date.now()}-${filename}`;
  await R2.send(new PutObjectCommand({
    Bucket: process.env.CF_R2_BUCKET_NAME!,
    Key: key,
    Body: file,
    ContentType: "application/pdf",
    ContentDisposition: `attachment; filename="${filename}"`,
    Metadata: { userId },
  }));
  return key; // Store this key in DB, not the full URL
}

export async function getResumeSignedUrl(key: string): Promise<string> {
  // Generates a pre-signed URL valid for 1 hour
  const command = new GetObjectCommand({
    Bucket: process.env.CF_R2_BUCKET_NAME!,
    Key: key,
  });
  return getSignedUrl(R2, command, { expiresIn: 3600 });
}

export async function uploadCompanyLogo(
  file: Buffer,
  companyId: string,
  contentType: string
): Promise<string> {
  const ext = contentType.split("/")[1] || "jpg";
  const key = `logos/${companyId}.${ext}`;
  await R2.send(new PutObjectCommand({
    Bucket: process.env.CF_R2_BUCKET_NAME!,
    Key: key,
    Body: file,
    ContentType: contentType,
    // Note: set this bucket as public in R2 dashboard for logo URLs
  }));
  return `${process.env.CF_R2_PUBLIC_URL}/${key}`;
}

FILE 2: app/api/upload/resume/route.ts
---
import { createClient } from "@/lib/supabase/server";
import { uploadResume } from "@/lib/r2/upload";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File;
  
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: "File too large (max 2MB)" }, { status: 400 });
  if (file.type !== "application/pdf") return NextResponse.json({ error: "Only PDF allowed" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = await uploadResume(buffer, user.id, file.name);

  // Update seeker_profiles with resume key
  await supabase.from("seeker_profiles").update({
    resume_url: key,
    resume_filename: file.name,
  }).eq("id", user.id);

  return NextResponse.json({ success: true, key });
}

After creating files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 11: EMAIL NOTIFICATIONS ═══

```
You are continuing to build DesiJobs.in. Set up email notifications using Brevo (free 300/day).

FILE 1: lib/email/brevo.ts
---
const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

interface EmailPayload {
  to: { email: string; name: string }[];
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  if (!process.env.BREVO_API_KEY) {
    console.warn("BREVO_API_KEY not set, skipping email");
    return false;
  }
  try {
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: "DesiJobs.in", email: "noreply@desijobs.in" },
        ...payload,
      }),
    });
    return res.ok;
  } catch (e) {
    console.error("Email send failed:", e);
    return false;
  }
}

// Template functions
export function applicationReceivedEmail(seekerName: string, jobTitle: string, companyName: string) {
  return {
    subject: `Application Received – ${jobTitle} at ${companyName}`,
    htmlContent: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ea580c;">Application Received! ✓</h2>
        <p>Hi ${seekerName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been received successfully.</p>
        <p>The employer will review your profile and contact you if shortlisted. You can track your application status at <a href="https://desijobs.in/seeker/applications">My Applications</a>.</p>
        <hr/>
        <p style="color: #666; font-size: 12px;">DesiJobs.in – India's Free Job Portal | <a href="https://desijobs.in">desijobs.in</a></p>
      </div>
    `,
  };
}

export function applicationStatusEmail(seekerName: string, jobTitle: string, status: string) {
  const statusMessages: Record<string, string> = {
    viewed: "Your application has been viewed by the employer.",
    shortlisted: "🎉 Great news! You have been shortlisted for this position.",
    interview_scheduled: "🗓️ The employer wants to schedule an interview with you.",
    selected: "🎊 Congratulations! You have been selected for this position.",
    rejected: "We regret to inform you that your application was not shortlisted this time.",
  };
  return {
    subject: `Application Update – ${jobTitle}`,
    htmlContent: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ea580c;">Application Update</h2>
        <p>Hi ${seekerName},</p>
        <p>${statusMessages[status] || "Your application status has been updated."}</p>
        <p><strong>Position:</strong> ${jobTitle}</p>
        <a href="https://desijobs.in/seeker/applications" style="background: #ea580c; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 10px;">View Application →</a>
        <hr/>
        <p style="color: #666; font-size: 12px;">DesiJobs.in – India's Free Job Portal</p>
      </div>
    `,
  };
}

export function newApplicantEmail(employerName: string, jobTitle: string, seekerName: string, applicantsPageUrl: string) {
  return {
    subject: `New Application – ${jobTitle}`,
    htmlContent: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ea580c;">New Applicant!</h2>
        <p>Hi ${employerName},</p>
        <p><strong>${seekerName}</strong> has applied for your job posting: <strong>${jobTitle}</strong></p>
        <a href="${applicantsPageUrl}" style="background: #ea580c; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 10px;">Review Application →</a>
        <hr/>
        <p style="color: #666; font-size: 12px;">DesiJobs.in – Free Hiring Platform</p>
      </div>
    `,
  };
}

After creating files: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 12: HOMEPAGE ═══

```
You are continuing to build DesiJobs.in. Now build the homepage at app/page.tsx.
This is the MOST VISITED page. It must be fast, clear, and SEO-friendly.

Design direction: Clean, warm, confident. Orange (#ea580c) as primary.
Mobile-first. Real data loaded server-side.

SECTIONS TO BUILD:

1. HERO SECTION
- Headline: "Find Your Dream Job in India – 100% Free"
- Subheadline: "No subscription. No hidden fees. Thousands of real jobs across India."
- JobSearchBar component (keyword + city + Search button)
- Stats bar below: "12,000+ Active Jobs | 5,000+ Companies | 2,00,000+ Seekers"
- Background: warm cream/orange gradient, NOT a stock photo

2. POPULAR CATEGORIES (fetch from DB, show job counts)
- Grid of 8 industry cards with icons and job counts
- Example: "BPO / Call Centre — 1,200 jobs"
- Each links to /jobs/[industry]-jobs

3. FEATURED CITIES (show top 10 metros with job counts)
- Horizontal scrollable row on mobile
- Example: "Mumbai — 2,400 jobs"
- Each links to /jobs/in-[city]

4. LATEST JOBS (show 6 most recent active jobs)
- 3-column grid on desktop, 1-column on mobile
- JobCard components
- "View all jobs →" link

5. HOW IT WORKS
- 3 steps for job seekers: Search → Apply → Get Hired
- 3 steps for employers: Post Job → Review → Hire
- Clean icon + text format

6. WHY DESIJOBS (trust builders)
- ✓ 100% Free – Always
- ✓ No Spam Calls
- ✓ Verified Employers
- ✓ Jobs Across 200+ Cities
- ✓ Mobile Friendly

7. JOB ALERTS CTA
- "Get Jobs in Your City on WhatsApp"
- Form: phone number + city select → subscribe
- Small, warm section

8. BLOG PREVIEW (2-3 latest articles, hardcoded for now)
- "Interview Tips for Freshers"
- "How to Write a Resume with No Experience"
- "Top BPO Companies Hiring in Hyderabad 2024"

9. FOOTER (from Navbar phase)

All sections use container mx-auto px-4 max-w-7xl.
Load data server-side. No loading spinners on initial page load.
revalidate = 3600 (1 hour cache on homepage)

Also add these meta tags specifically for homepage:
- title: "DesiJobs.in – Free Job Search India | Find Jobs & Hire Talent"
- description: "Search 10,000+ jobs across India for free. BPO, IT, Sales, Banking, Healthcare jobs in Mumbai, Delhi, Bangalore, Hyderabad and 200 more cities. Post jobs free."
- keywords: "jobs in india, free job portal india, jobs near me, bpo jobs, it jobs india, work from home jobs india, freshers jobs"

After creating the file: npx tsc --noEmit and report errors.
```

---

### ═══ PHASE 13: DEPLOYMENT & CLOUDFLARE ═══

```
You are finishing the DesiJobs.in setup. Now configure deployment and Cloudflare CDN.

FILE 1: next.config.js
---
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "*.cloudflare.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google avatars
    ],
    formats: ["image/webp", "image/avif"],
    minimumCacheTTL: 86400, // 24 hours
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/jobs/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};
module.exports = nextConfig;

FILE 2: .vercelignore
---
.env.local
node_modules
.git
supabase

FILE 3: vercel.json
---
{
  "regions": ["bom1"],
  "functions": {
    "app/api/**/*": {
      "maxDuration": 10
    }
  }
}
Note: bom1 = Mumbai region (closest to Indian users = lowest latency)

INSTRUCTIONS FOR USER (do not code these, just output as comments):

// VERCEL SETUP:
// 1. Push code to GitHub
// 2. Go to vercel.com → Import Project → Select repo
// 3. Add all env vars from .env.local to Vercel dashboard
// 4. Deploy

// CLOUDFLARE SETUP (after domain points to Cloudflare):
// 1. Add desijobs.in to Cloudflare (free plan)
// 2. Update nameservers at your domain registrar
// 3. In Cloudflare DNS: Add CNAME record pointing to your Vercel URL
// 4. SSL/TLS: Set to "Full (Strict)"
// 5. Caching Rules: Cache Level = Standard for /jobs/* paths
// 6. Page Rules: Cache Everything for /jobs/in-* (TTL = 1 hour)
// 7. R2: Create bucket "desijobs-uploads", enable public access for logos/ prefix only

// SUPABASE SETUP:
// 1. Create project at supabase.com
// 2. Run migrations/001_initial_schema.sql in SQL Editor
// 3. Run seed.sql in SQL Editor
// 4. Enable Email + Phone auth in Authentication > Providers
// 5. Enable Google OAuth: add client ID/secret from Google Console
// 6. Set Site URL to https://desijobs.in in Auth settings
// 7. Add https://desijobs.in/auth/callback to Redirect URLs

// BREVO SETUP:
// 1. Create account at brevo.com (free)
// 2. Verify sending domain desijobs.in
// 3. Add DKIM + SPF DNS records (Brevo provides them)
// 4. Get API key from Settings > API Keys

// GOOGLE SEARCH CONSOLE:
// 1. Verify domain at search.google.com/search-console
// 2. Submit sitemap: https://desijobs.in/sitemap.xml
// 3. Request indexing for homepage

Run final check: npm run build
If any errors, fix them before deploying.
```

---

## PART 6 — SEO STRATEGY (DETAILED)

### Target Keywords Matrix

| Priority | Keyword Pattern | Monthly Searches | Competition |
|---|---|---|---|
| P1 | "jobs in [city]" | 50k–500k/city | Low-Medium |
| P1 | "[role] jobs" | 10k–200k | Low |
| P1 | "BPO jobs in [city]" | 5k–50k | Low |
| P2 | "[city] [industry] jobs" | 2k–20k | Very Low |
| P2 | "work from home jobs [city]" | 10k–100k | Low |
| P3 | "fresher jobs [city]" | 5k–50k | Low |
| P3 | "[specific role] vacancy [city]" | 1k–10k | Very Low |

### Pages That Drive 80% of Traffic (Focus Here)

1. `/jobs/in-hyderabad` — "jobs in hyderabad" (150k searches/month)
2. `/jobs/in-bangalore` — "jobs in bangalore" (300k searches/month)
3. `/jobs/bpo-call-centre-jobs` — "bpo jobs" (200k searches/month)
4. `/jobs/in-hyderabad/bpo-call-centre` — "bpo jobs in hyderabad" (50k searches/month)
5. `/jobs/customer-care-executive-jobs` — "customer care jobs" (100k searches/month)

### Auto-Generated Blog Strategy (SEO Content Machine)

Create these articles (hardcoded initially, then automate):

**File: `app/blog/`** with these articles as `.mdx` files:

```
top-bpo-companies-hiring-in-hyderabad-2024.mdx
how-to-write-a-resume-for-freshers-india.mdx
work-from-home-jobs-india-guide.mdx
data-entry-jobs-work-from-home-india.mdx
interview-tips-call-centre-jobs.mdx
customer-care-executive-salary-india.mdx
it-jobs-bangalore-freshers.mdx
bank-jobs-government-vs-private-india.mdx
```

Each article should be 1000–1500 words, optimized for long-tail keywords.

### Internal Linking Strategy

Every job card must link to:
- Its city page (`/jobs/in-[city]`)
- Its industry page (`/jobs/[industry]-jobs`)

Every city page must link to:
- Top 8 industry combinations for that city
- Top 5 role combinations

Every job detail page must show:
- "More [Role] jobs in [City]" section
- "More jobs at [Company]" section

---

## PART 7 — PERFORMANCE BUDGET

| Metric | Target | How |
|---|---|---|
| LCP | < 2.5s | Server Components, no client waterfalls |
| FCP | < 1.2s | Static homepage, ISR |
| CLS | < 0.1 | Reserve image dimensions |
| TTFB | < 200ms | Vercel Mumbai region + Cloudflare CDN |
| JS Bundle | < 150KB | No heavy client libraries |
| DB queries per page | < 3 | Cache with unstable_cache |

---

## PART 8 — SECURITY CHECKLIST

- [ ] RLS enabled on all tables ✓ (done in schema)
- [ ] No service role key in client code ✓
- [ ] All API routes verify auth before processing
- [ ] File upload: validate type + size server-side ✓
- [ ] SQL injection: impossible via Supabase client (parameterized)
- [ ] XSS: dangerouslySetInnerHTML only used for structured data (JSON-LD)
- [ ] CSRF: Next.js Server Actions handle this automatically
- [ ] Rate limiting: Add Cloudflare Rate Limiting rules (free tier allows basic rules)
  - Rule: Max 10 requests/minute to /api/upload/*
  - Rule: Max 5 requests/minute to /api/apply/*
- [ ] Spam job posts: Add employer email verification step before jobs go live
- [ ] Phone number visible to employers only after application submitted

---

## PART 9 — SCALE ROADMAP (Free → Paid)

### Free (0–10k users)
Current stack handles this completely.
Supabase: 500MB DB (each job ~5KB, each user ~2KB → supports 50k jobs + 100k users comfortably)

### Approaching Limits (10k–50k users)
- Add Redis caching via Upstash (free tier: 10k requests/day)
- Enable Cloudflare Cache Rules for all `/jobs/*` pages
- Archive expired jobs to keep DB lean

### Scale Up (50k–500k users)
- Upgrade Supabase to Pro ($25/mo) for 8GB DB + 100k MAU
- Add Algolia/Typesense for better search (Algolia free: 10k searches/month)
- Consider splitting read replicas

### Revenue Model (to sustain the free portal)
- Featured job listings (paid boost, shown at top for 7 days)
- Employer verified badge (₹499/year)
- Resume access for employers beyond 20/month (pay-per-resume)
- Job alert emails to candidates (employer can pay for targeted alerts)
- **Never charge job seekers — ever.**

---

## FINAL CHECKLIST BEFORE LAUNCH

- [ ] All 13 phases completed and TypeScript compiling clean
- [ ] Database schema deployed to Supabase
- [ ] Seed data inserted (cities, industries, roles, skills)
- [ ] .env.local filled with real credentials
- [ ] Deployed to Vercel (Mumbai region)
- [ ] Domain pointed to Cloudflare
- [ ] SSL working
- [ ] Sitemap accessible at /sitemap.xml
- [ ] Google Search Console verified and sitemap submitted
- [ ] Test job posting flow end-to-end
- [ ] Test job application flow end-to-end
- [ ] Test on mobile (Android Chrome — most Indian users)
- [ ] Lighthouse score: Performance > 85, SEO = 100
- [ ] OG image shows correctly on WhatsApp link preview (critical for India)
- [ ] Add 5 real test jobs to verify search works
- [ ] Verify RLS prevents cross-user data access

---

*DesiJobs.in — Built for Bharat. Free forever.*
