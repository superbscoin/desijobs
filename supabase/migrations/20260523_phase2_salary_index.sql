-- Phase 2: Salary Truth Index & Roles

-- 1. Salary Index (Aggregate Truth)
CREATE TABLE IF NOT EXISTS salary_index (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_role TEXT NOT NULL, -- e.g., "Telecaller", "Delivery Partner"
  city TEXT NOT NULL,     -- e.g., "Mumbai"
  min_salary_reported INTEGER NOT NULL,
  max_salary_reported INTEGER NOT NULL,
  average_salary INTEGER NOT NULL,
  sample_size INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compound unique constraint for fast lookups
ALTER TABLE salary_index ADD CONSTRAINT uq_role_city UNIQUE (job_role, city);

-- 2. User Salary Reports (Crowdsourced data)
CREATE TABLE IF NOT EXISTS user_salary_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  company_id UUID REFERENCES companies(id),
  job_role TEXT NOT NULL,
  city TEXT NOT NULL,
  monthly_salary INTEGER NOT NULL,
  years_experience INTEGER,
  employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'freelance')),
  is_verified BOOLEAN DEFAULT FALSE, -- e.g., if they provided an offer letter
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE salary_index ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_salary_reports ENABLE ROW LEVEL SECURITY;

-- Policies
-- Anyone can read the aggregate salary index
CREATE POLICY "Public can read salary index" ON salary_index FOR SELECT USING (true);

-- Users can submit salary reports
CREATE POLICY "Users can submit salary reports" ON user_salary_reports FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can read their own salary reports
CREATE POLICY "Users can view own salary reports" ON user_salary_reports FOR SELECT USING (auth.uid() = user_id);

-- Insert some dummy aggregate data so the UI works immediately
INSERT INTO salary_index (job_role, city, min_salary_reported, max_salary_reported, average_salary, sample_size)
VALUES 
  ('Telecaller', 'Mumbai', 12000, 25000, 16500, 142),
  ('Delivery Partner', 'Bengaluru', 15000, 35000, 22000, 318),
  ('Office Boy', 'Delhi NCR', 10000, 18000, 13500, 89),
  ('Sales Agent', 'Pune', 15000, 40000, 24000, 210)
ON CONFLICT (job_role, city) DO NOTHING;
