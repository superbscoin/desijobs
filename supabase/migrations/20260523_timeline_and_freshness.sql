-- ================================================================
-- DESIJOBS.IN — Migration: Candidate Timeline & 15-Day Freshness Rules
-- Run this in Supabase SQL Editor
-- ================================================================

-- 1. Add timeline details and certificate storage fields to seeker_experience
ALTER TABLE seeker_experience ADD COLUMN IF NOT EXISTS salary INTEGER;
ALTER TABLE seeker_experience ADD COLUMN IF NOT EXISTS certificate_url TEXT;
ALTER TABLE seeker_experience ADD COLUMN IF NOT EXISTS certificate_filename VARCHAR(200);

-- 2. Add last_active timestamp to core users table to track logins/activity
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active TIMESTAMPTZ DEFAULT NOW();

-- 3. Update the SELECT policy for jobs to hide listings from employers who haven't logged in for 15 days
DROP POLICY IF EXISTS "jobs_public_read" ON jobs;
CREATE POLICY "jobs_public_read" ON jobs FOR SELECT USING (
  status = 'active' 
  AND expires_at > NOW()
  AND EXISTS (
    SELECT 1 FROM users u 
    WHERE u.id = jobs.employer_id 
    AND u.last_active >= NOW() - INTERVAL '15 days'
  )
);

-- 4. Update the SELECT policy for seeker profiles to hide inactive candidates (15+ days) from employers
DROP POLICY IF EXISTS "seeker_profile_employer_read" ON seeker_profiles;
CREATE POLICY "seeker_profile_employer_read" ON seeker_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type = 'employer')
  AND EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = seeker_profiles.id
    AND u.last_active >= NOW() - INTERVAL '15 days'
  )
);

-- 5. Seeding Expanded Skills List (120+ Structured Skills)
-- First clean up to avoid duplicates if any exists
-- Categories: 'communication', 'computer', 'tech', 'bpo', 'sales', 'finance', 'delivery', 'security', 'hospitality', 'healthcare', 'education', 'design', 'marketing', 'trades', 'other'

INSERT INTO skills (name, slug, category) VALUES
  -- Communication
  ('English Speaking', 'english-speaking', 'communication'),
  ('Hindi Speaking', 'hindi-speaking', 'communication'),
  ('Telugu Speaking', 'telugu-speaking', 'communication'),
  ('Tamil Speaking', 'tamil-speaking', 'communication'),
  ('Kannada Speaking', 'kannada-speaking', 'communication'),
  ('Marathi Speaking', 'marathi-speaking', 'communication'),
  ('Bengali Speaking', 'bengali-speaking', 'communication'),
  ('Gujarati Speaking', 'gujarati-speaking', 'communication'),
  
  -- Computer / Office
  ('MS Office Suite', 'ms-office-suite', 'computer'),
  ('MS Excel (Advanced)', 'ms-excel-advanced', 'computer'),
  ('MS Word', 'ms-word-doc', 'computer'),
  ('Data Entry Speed', 'data-entry-speed', 'computer'),
  ('Internet Browsing', 'internet-browsing', 'computer'),
  ('Email Management', 'email-management', 'computer'),
  ('Zoho CRM', 'zoho-crm', 'computer'),
  ('Salesforce CRM', 'salesforce-crm', 'computer'),
  ('Google Sheets', 'google-sheets', 'computer'),
  
  -- IT / Tech / Software
  ('JavaScript Programming', 'javascript-prog', 'tech'),
  ('TypeScript', 'typescript-lang', 'tech'),
  ('Python Programming', 'python-prog', 'tech'),
  ('Java Development', 'java-dev', 'tech'),
  ('React.js Framework', 'reactjs-framework', 'tech'),
  ('Next.js Framework', 'nextjs-framework', 'tech'),
  ('Node.js Backend', 'nodejs-backend', 'tech'),
  ('SQL Databases', 'sql-databases', 'tech'),
  ('MongoDB / NoSQL', 'mongodb-nosql', 'tech'),
  ('HTML5 & CSS3', 'html5-css3', 'tech'),
  ('Android Development', 'android-dev', 'tech'),
  ('iOS Swift Development', 'ios-swift-dev', 'tech'),
  ('Flutter Hybrid Dev', 'flutter-hybrid-dev', 'tech'),
  ('Git / Version Control', 'git-control', 'tech'),
  ('AWS Cloud Infrastructure', 'aws-cloud', 'tech'),
  ('Docker Containers', 'docker-containers', 'tech'),
  
  -- BPO / Customer Care
  ('Customer Support Handling', 'customer-support-handling', 'bpo'),
  ('Inbound Calling Support', 'inbound-calling-support', 'bpo'),
  ('Outbound Calling Support', 'outbound-calling-support', 'bpo'),
  ('Chat Support Executive', 'chat-support-exec', 'bpo'),
  ('Email Support Executive', 'email-support-exec', 'bpo'),
  ('Technical Support Desk', 'technical-support-desk', 'bpo'),
  ('Voice Process Ops', 'voice-process-ops', 'bpo'),
  ('Non-Voice Process Ops', 'non-voice-process-ops', 'bpo'),
  ('Telecalling Telesales', 'telecalling-telesales-skill', 'bpo'),
  
  -- Sales / Marketing
  ('Cold Calling Leads', 'cold-calling-leads', 'sales'),
  ('Lead Generation Tools', 'lead-generation-tools', 'sales'),
  ('B2B Sales Operations', 'b2b-sales-ops', 'sales'),
  ('B2C Consumer Sales', 'b2c-consumer-sales', 'sales'),
  ('Field Sales / Marketing', 'field-sales-mktg', 'sales'),
  ('Target Achievement Ops', 'target-achievement-ops', 'sales'),
  ('Negotiation Skills', 'negotiation-skills', 'sales'),
  ('Social Media Marketing', 'social-media-mktg', 'marketing'),
  ('Search Engine Optimization (SEO)', 'seo-optimization', 'marketing'),
  ('Google Ads Campaigns', 'google-ads-campaigns', 'marketing'),
  ('Facebook Ads Manager', 'facebook-ads-manager', 'marketing'),
  ('Content Writing / Copywriting', 'content-writing-copy', 'marketing'),
  ('Email Marketing Tooling', 'email-marketing-tooling', 'marketing'),
  
  -- Finance / Accounts
  ('Tally Prime / ERP 9', 'tally-prime-erp', 'finance'),
  ('GST Returns Filing', 'gst-returns-filing', 'finance'),
  ('Income Tax Filing', 'income-tax-filing', 'finance'),
  ('Accounts Payable / Receivable', 'accounts-payable-receivable', 'finance'),
  ('Bookkeeping Accounting', 'bookkeeping-accounting', 'finance'),
  ('Financial Billing & Invoicing', 'financial-billing-invoicing', 'finance'),
  ('QuickBooks software', 'quickbooks-software', 'finance'),
  
  -- Logistics / Driving
  ('Two-Wheeler Driving (License)', 'two-wheeler-driving-lic', 'delivery'),
  ('Four-Wheeler Driving (Commercial License)', 'four-wheeler-commercial-lic', 'delivery'),
  ('Route Navigation / Google Maps', 'route-navigation-maps', 'delivery'),
  ('Courier & Package Handling', 'courier-package-handling', 'delivery'),
  ('Warehouse Inventory Control', 'warehouse-inventory-control', 'delivery'),
  ('Forklift Driving License', 'forklift-driving-lic', 'delivery'),
  ('Loading & Unloading cargo', 'loading-unloading-cargo', 'delivery'),
  
  -- Security Services
  ('Security Guard Training', 'security-guard-training', 'security'),
  ('CCTV Camera Monitoring', 'cctv-camera-monitoring', 'security'),
  ('Fire Fighting & Safety Protocols', 'fire-fighting-safety', 'security'),
  ('Crowd Control & Management', 'crowd-control-management', 'security'),
  
  -- Hospitality / Food / Travel
  ('Indian Cooking (Chef)', 'indian-cooking-chef', 'hospitality'),
  ('Continental Cooking (Chef)', 'continental-cooking-chef', 'hospitality'),
  ('Baking & Pastry Making', 'baking-pastry-making', 'hospitality'),
  ('Waiter / Steward Services', 'waiter-steward-services', 'hospitality'),
  ('Housekeeping & Room Cleaning', 'housekeeping-room-cleaning', 'hospitality'),
  ('Hotel Front Desk Receptionist', 'hotel-front-desk-receptionist', 'hospitality'),
  ('Billing Counter Operations', 'billing-counter-ops', 'hospitality'),
  ('Coffee Making / Barista', 'coffee-making-barista', 'hospitality'),
  
  -- Healthcare / Wellness
  ('General Nursing (GNM/ANM)', 'general-nursing-gnm-anm', 'healthcare'),
  ('First Aid & CPR Administration', 'first-aid-cpr-admin', 'healthcare'),
  ('Pharmacy dispensing', 'pharmacy-dispensing', 'healthcare'),
  ('Medical Lab Technology (DMLT)', 'medical-lab-tech-dmlt', 'healthcare'),
  ('Patient Care assistance', 'patient-care-assistance', 'healthcare'),
  
  -- Education / Training
  ('Primary School Teaching', 'primary-school-teaching', 'education'),
  ('High School Subject Teaching', 'high-school-subject-teaching', 'education'),
  ('Online Tutoring techniques', 'online-tutoring-techniques', 'education'),
  ('Curriculum & Lesson Planning', 'curriculum-lesson-planning', 'education'),
  
  -- Design / Creative
  ('Graphic Designing', 'graphic-designing-skill', 'design'),
  ('UI/UX App Prototyping (Figma)', 'uiux-prototyping-figma', 'design'),
  ('Adobe Photoshop editing', 'adobe-photoshop-editing', 'design'),
  ('Adobe Premiere Pro Video Editing', 'premiere-pro-editing', 'design'),
  ('Canva graphics creation', 'canva-graphics-creation', 'design'),
  
  -- Trades / Mechanical / Technical
  ('Electrician / Wiring repair', 'electrician-wiring-repair', 'trades'),
  ('Plumbing & Pipe Fitting', 'plumbing-pipe-fitting', 'trades'),
  ('Carpentry & Woodwork', 'carpentry-woodwork', 'trades'),
  ('Welding & Metal Fabrication', 'welding-metal-fabrication', 'trades'),
  ('AC & Refrigerator Repair', 'ac-refrigerator-repair', 'trades'),
  ('Home Appliance Servicing', 'home-appliance-servicing', 'trades'),
  ('CNC Machine Operation', 'cnc-machine-operation', 'trades'),
  ('Mechanical Assembly / Fitter', 'mechanical-assembly-fitter', 'trades')
ON CONFLICT (slug) DO NOTHING;
