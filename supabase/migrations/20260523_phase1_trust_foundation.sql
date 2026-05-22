-- Phase 1: Trust & Foundation Migrations

-- 1. Company Verification Extensions
ALTER TABLE companies ADD COLUMN IF NOT EXISTS verification_tier TEXT DEFAULT 'registered';
ALTER TABLE companies ADD COLUMN IF NOT EXISTS gst_number TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS cin_number TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS verification_docs TEXT[];
ALTER TABLE companies ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES profiles(id);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS verification_notes TEXT;

-- 2. Ratings System
CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rater_id UUID REFERENCES auth.users(id) NOT NULL,
  rated_entity_type TEXT CHECK (rated_entity_type IN ('company', 'candidate')),
  rated_company_id UUID REFERENCES companies(id),
  rated_user_id UUID REFERENCES auth.users(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  
  -- Company rating dimensions
  offer_genuineness INTEGER CHECK (offer_genuineness BETWEEN 1 AND 5),
  salary_on_time INTEGER CHECK (salary_on_time BETWEEN 1 AND 5),
  workplace_safety INTEGER CHECK (workplace_safety BETWEEN 1 AND 5),
  hr_behaviour INTEGER CHECK (hr_behaviour BETWEEN 1 AND 5),
  
  -- Candidate rating dimensions (from employer)
  punctuality INTEGER CHECK (punctuality BETWEEN 1 AND 5),
  attitude INTEGER CHECK (attitude BETWEEN 1 AND 5),
  showed_up_for_interview BOOLEAN,
  
  review_text TEXT,
  is_anonymous BOOLEAN DEFAULT TRUE,
  employment_period_months INTEGER,
  
  helpful_votes INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aggregate rating view
CREATE MATERIALIZED VIEW IF NOT EXISTS company_rating_summary AS
SELECT 
  rated_company_id,
  COUNT(*) as total_ratings,
  AVG(rating)::NUMERIC(3,1) as overall_rating,
  AVG(offer_genuineness)::NUMERIC(3,1) as offer_genuineness_avg,
  AVG(salary_on_time)::NUMERIC(3,1) as salary_on_time_avg,
  AVG(workplace_safety)::NUMERIC(3,1) as workplace_safety_avg
FROM ratings
WHERE rated_entity_type = 'company' AND status = 'approved'
GROUP BY rated_company_id;

-- 3. Volunteer Program
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  full_name TEXT NOT NULL,
  city TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  current_occupation TEXT,
  motivation TEXT NOT NULL,
  availability_hrs_per_week INTEGER,
  languages TEXT[],
  status TEXT DEFAULT 'pending',
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES profiles(id)
);

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_volunteer BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS volunteer_city TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS volunteer_since TIMESTAMP WITH TIME ZONE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS volunteer_actions_count INTEGER DEFAULT 0;

-- 4. Fraud Reporting
CREATE TABLE IF NOT EXISTS fraud_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id UUID REFERENCES auth.users(id),
  reporter_contact TEXT,
  entity_type TEXT CHECK (entity_type IN ('job_listing', 'company', 'recruiter')),
  entity_id UUID,
  fraud_type TEXT CHECK (fraud_type IN ('asked_for_money', 'fake_company', 'bait_switch_salary', 'harassment', 'spam_calls', 'fake_job', 'other')),
  description TEXT NOT NULL,
  evidence_urls TEXT[],
  status TEXT DEFAULT 'open',
  admin_notes TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_reports ENABLE ROW LEVEL SECURITY;

-- Basic Policies (can be refined later)
CREATE POLICY "Public can read approved ratings" ON ratings FOR SELECT USING (status = 'approved');
CREATE POLICY "Users can insert ratings" ON ratings FOR INSERT WITH CHECK (auth.uid() = rater_id);
CREATE POLICY "Users can view their own volunteer apps" ON volunteer_applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert volunteer apps" ON volunteer_applications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can insert fraud reports" ON fraud_reports FOR INSERT WITH CHECK (auth.uid() = reporter_user_id);
