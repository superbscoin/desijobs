"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createJob } from "@/lib/actions/jobs";
import { useToast } from "@/components/ui/toaster";
import { City, Industry, JobRole } from "@/lib/supabase/types";
import { EDUCATION_LEVELS, GENDER_OPTIONS, SHIFT_OPTIONS, INDIAN_LANGUAGES } from "@/lib/data/salary-brackets";
import { Briefcase, MapPin, IndianRupee, User, Info, ArrowRight, ArrowLeft, ShieldAlert, CheckCircle } from "lucide-react";

interface PostJobFormProps {
  cities: City[];
  industries: Industry[];
  jobRoles: JobRole[];
  employerEmail?: string;
  employerPhone?: string;
}

export default function PostJobForm({ cities, industries, jobRoles, employerEmail = "", employerPhone = "" }: PostJobFormProps) {
  const { toast } = useToast();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [scamDetected, setScamDetected] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [cityId, setCityId] = useState("");
  const [locality, setLocality] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [roleId, setRoleId] = useState("");
  const [jobType, setJobType] = useState("full_time");
  const [isRemote, setIsRemote] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);

  const [experienceMin, setExperienceMin] = useState("0");
  const [experienceMax, setExperienceMax] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [educationRequired, setEducationRequired] = useState("12th Pass");
  const [genderPreference, setGenderPreference] = useState("any");
  const [shiftType, setShiftType] = useState("any");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["English", "Hindi"]);
  const [openings, setOpenings] = useState("1");

  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [benefits, setBenefits] = useState("");

  const [contactEmail, setContactEmail] = useState(employerEmail);
  const [contactPhone, setContactPhone] = useState(employerPhone);
  const [contactWhatsapp, setContactWhatsapp] = useState(employerPhone);
  const [showContact, setShowContact] = useState(true);

  // Screening Questions State
  const [bpoDesignation, setBpoDesignation] = useState("");
  const [excelSkilled, setExcelSkilled] = useState("");
  const [draCertified, setDraCertified] = useState("");
  const [bpoLanguages, setBpoLanguages] = useState<string[]>([]);
  const [bpoShifts, setBpoShifts] = useState<string[]>([]);
  const [bpoGender, setBpoGender] = useState("");
  const [bpoAddressProof, setBpoAddressProof] = useState<string[]>([]);
  const [bpoPhotoId, setBpoPhotoId] = useState("");
  const [bpoPassport, setBpoPassport] = useState("");

  const [deliveryBike, setDeliveryBike] = useState("");
  const [deliveryLicense, setDeliveryLicense] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [deliveryTravel, setDeliveryTravel] = useState("");
  const [deliveryDeposit, setDeliveryDeposit] = useState("");

  const [officeTyping, setOfficeTyping] = useState("");
  const [officeExcel, setOfficeExcel] = useState("");
  const [officeEnglish, setOfficeEnglish] = useState("");
  const [officeLaptop, setOfficeLaptop] = useState("");

  const [itiCertified, setItiCertified] = useState("");
  const [itiSafety, setItiSafety] = useState("");
  const [itiLifting, setItiLifting] = useState("");
  const [itiTools, setItiTools] = useState("");

  // Determine active category based on role slug
  const activeRole = jobRoles.find((r) => r.id === parseInt(roleId));
  const roleSlug = activeRole?.slug || "";
  const roleIndustryId = activeRole?.industry_id;

  const isBpoCategory = 
    roleIndustryId === 1 || 
    ["telecaller", "customer-care-executive", "customer-support-executive", "bpo-associate", "inbound-customer-service", "outbound-sales-executive", "chat-support-executive", "email-support-executive", "voice-process-executive", "non-voice-process-executive"].includes(roleSlug);
  
  const isDeliveryCategory = ["delivery-boy", "delivery-executive", "driver"].includes(roleSlug);
  
  const isOfficeCategory = ["data-entry-operator", "back-office-executive", "office-assistant", "receptionist", "administrative-assistant", "executive-assistant", "personal-assistant"].includes(roleSlug);
  
  const isItiCategory = ["electrician", "plumber", "carpenter", "welder", "fitter", "machinist", "supervisor-production"].includes(roleSlug);

  // Filter job roles by selected industry
  const filteredRoles = jobRoles.filter(
    (role) => !industryId || role.industry_id === parseInt(industryId)
  );

  const handleLanguageToggle = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleToggleItem = (item: string, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleNext = () => {
    // Basic step validations
    if (step === 1) {
      if (!title.trim() || !cityId || !industryId || !roleId) {
        toast({
          title: "Fields Required",
          description: "Please fill in Job Title, City, Industry and Job Role.",
          variant: "destructive",
        });
        return;
      }
    } else if (step === 2) {
      if (experienceMin === "" || openings === "") {
        toast({
          title: "Fields Required",
          description: "Please specify vacancies and minimum experience.",
          variant: "destructive",
        });
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim()) {
      toast({
        title: "Description Required",
        description: "Please write a comprehensive job description to attract candidates.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      // Serialize screening responses into markdown bullet points
      let finalRequirements = requirements.trim();
      let screeningDetails: string[] = [];

      if (isBpoCategory) {
        if (bpoDesignation) screeningDetails.push(`- **BPO Designation**: ${bpoDesignation}`);
        if (excelSkilled) screeningDetails.push(`- **Skilled in MS Excel**: ${excelSkilled}`);
        if (draCertified) screeningDetails.push(`- **DRA Certification**: ${draCertified}`);
        if (bpoLanguages.length > 0) screeningDetails.push(`- **Languages Required**: ${bpoLanguages.join(", ")}`);
        if (bpoShifts.length > 0) screeningDetails.push(`- **Preferred Job Shift**: ${bpoShifts.join(", ")}`);
        if (bpoGender) screeningDetails.push(`- **Gender Preference**: ${bpoGender}`);
        if (bpoAddressProof.length > 0) screeningDetails.push(`- **Address Proof Required**: ${bpoAddressProof.join(", ")}`);
        if (bpoPhotoId) screeningDetails.push(`- **Photo ID Proof Required**: ${bpoPhotoId}`);
        if (bpoPassport) screeningDetails.push(`- **Passport Requirement**: ${bpoPassport}`);
      } else if (isDeliveryCategory) {
        if (deliveryBike) screeningDetails.push(`- **Owns Bike/2-Wheeler**: ${deliveryBike}`);
        if (deliveryLicense) screeningDetails.push(`- **Driving License Type**: ${deliveryLicense}`);
        if (deliveryPhone) screeningDetails.push(`- **Owns Android Smart Phone**: ${deliveryPhone}`);
        if (deliveryTravel) screeningDetails.push(`- **Willingness to Deliver**: ${deliveryTravel}`);
        if (deliveryDeposit) screeningDetails.push(`- **Security Deposit/Bag Charge**: ${deliveryDeposit}`);
      } else if (isOfficeCategory) {
        if (officeTyping) screeningDetails.push(`- **Min. Typing Speed (wpm)**: ${officeTyping}`);
        if (officeExcel) screeningDetails.push(`- **Skilled in MS Office/Excel**: ${officeExcel}`);
        if (officeEnglish) screeningDetails.push(`- **Spoken English level**: ${officeEnglish}`);
        if (officeLaptop) screeningDetails.push(`- **Owns Laptop & WiFi Setup**: ${officeLaptop}`);
      } else if (isItiCategory) {
        if (itiCertified) screeningDetails.push(`- **ITI / Diploma Certification**: ${itiCertified}`);
        if (itiSafety) screeningDetails.push(`- **Safety Gear Requirement**: ${itiSafety}`);
        if (itiLifting) screeningDetails.push(`- **Heavy Lifting Capability (20kg+)**: ${itiLifting}`);
        if (itiTools) screeningDetails.push(`- **Specific Tool Handling Skill**: ${itiTools}`);
      }

      if (screeningDetails.length > 0) {
        const screeningBlock = `### 🎯 Screening & Role Specifications:\n${screeningDetails.join("\n")}`;
        finalRequirements = finalRequirements 
          ? `${finalRequirements}\n\n${screeningBlock}` 
          : screeningBlock;
      }
      
      const payload = {
        title: title.trim(),
        cityId: parseInt(cityId),
        locality: locality.trim() || null,
        industryId: parseInt(industryId),
        roleId: parseInt(roleId),
        jobType,
        isRemote,
        isUrgent,
        experienceMin: parseInt(experienceMin),
        experienceMax: experienceMax ? parseInt(experienceMax) : null,
        salaryMin: salaryMin ? parseInt(salaryMin) : null,
        salaryMax: salaryMax ? parseInt(salaryMax) : null,
        educationRequired,
        genderPreference,
        shiftType,
        languagesRequired: selectedLanguages,
        openings: parseInt(openings),
        description: description.trim(),
        requirements: finalRequirements || null,
        benefits: benefits.trim() || null,
        contactEmail: contactEmail.trim() || null,
        contactPhone: contactPhone.trim() || null,
        contact_whatsapp: contactWhatsapp.trim() || null,
        showContact,
      };

      const jobResult = await createJob(payload);

      if (jobResult.status === "pending_review") {
        setScamDetected(true);
        toast({
          title: "Hiring Ad Submitted — In Review",
          description: "Our safety filters flagged this posting for audit. Moderation team will review and push it live within 15 minutes.",
          variant: "success",
        });
      } else {
        toast({
          title: "Congratulations! 🎉",
          description: "Your job ad is now live on DesiJobs.in.",
          variant: "success",
        });
        router.push("/employer/dashboard");
      }
    } catch (err: any) {
      toast({
        title: "Posting Failed",
        description: err.message || "Failed to post your job listing. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (scamDetected) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-gray-150 rounded-3xl p-8 text-center shadow-lg my-12">
        <div className="h-16 w-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6">
          🛡️
        </div>
        <h2 className="text-xl font-bold font-display text-gray-900 mb-2">Job Posted Under Audit Review</h2>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          Thank you for listing your vacancy! Because our advanced machine learning filters detected trigger keywords (e.g. references to fees, deposits, or links) inside your description, this post has been queued for manual inspection by our safety team.
        </p>
        <div className="bg-amber-50/50 text-amber-800 text-xs rounded-2xl p-4 mb-6 text-left flex gap-3 border border-amber-100">
          <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <span>If approved as a genuine opportunity, it will automatically go live on the portal within 15 minutes. No further action is required from your side.</span>
        </div>
        <button
          onClick={() => router.push("/employer/dashboard")}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-sm"
        >
          Go to Recruiter Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white border border-gray-200/50 shadow-xl rounded-3xl p-6 md:p-8">
      {/* Visual step progress indicators */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center flex-1 last:flex-initial">
            <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
              step >= num ? "bg-brand-600 text-white" : "bg-gray-150 text-gray-400"
            }`}>
              {num}
            </span>
            <span className="ml-2 text-xs font-semibold text-gray-800 hidden sm:inline">
              {num === 1 ? "Job Basics" : num === 2 ? "Requirements" : "Recruiter Info"}
            </span>
            {num < 3 && (
              <div className={`flex-1 h-0.5 mx-4 ${
                step > num ? "bg-brand-600" : "bg-gray-100"
              }`}></div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* STEP 1: JOB BASICS */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-brand-600" />
              Step 1: Tell us about the Job Position
            </h3>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Job Title / Designation *
              </label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Telecalling Executive, Field Sales Manager"
                className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Industry Select */}
              <div>
                <label htmlFor="industry" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Industry Sector *
                </label>
                <select
                  id="industry"
                  required
                  value={industryId}
                  onChange={(e) => {
                    setIndustryId(e.target.value);
                    setRoleId(""); // Reset role on industry switch
                  }}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white"
                >
                  <option value="">Select Industry</option>
                  {industries.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Role Select */}
              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Job Role *
                </label>
                <select
                  id="role"
                  required
                  value={roleId}
                  disabled={!industryId}
                  onChange={(e) => setRoleId(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white disabled:opacity-50"
                >
                  <option value="">Select Role</option>
                  {filteredRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* City Select */}
              <div>
                <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  City Location *
                </label>
                <select
                  id="city"
                  required
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white"
                >
                  <option value="">Select Location</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name} ({city.state})
                    </option>
                  ))}
                </select>
              </div>

              {/* Locality text */}
              <div>
                <label htmlFor="locality" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Locality / Area Name
                </label>
                <input
                  id="locality"
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Andheri East, Sector 62"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>

              {/* Job Type Select */}
              <div>
                <label htmlFor="job-type" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Job Type *
                </label>
                <select
                  id="job-type"
                  required
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-850 text-sm bg-white"
                >
                  <option value="full_time">Full Time</option>
                  <option value="part_time">Part Time</option>
                  <option value="work_from_home">Work From Home / Remote</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                  <option value="freelance">Freelance</option>
                </select>
              </div>

              {/* Vacancies count */}
              <div>
                <label htmlFor="vacancies" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Number of Openings *
                </label>
                <input
                  id="vacancies"
                  type="number"
                  required
                  min="1"
                  value={openings}
                  onChange={(e) => setOpenings(e.target.value)}
                  placeholder="e.g. 5"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>
            </div>

            {/* Quick check toggles */}
            <div className="flex items-center gap-6 pt-3 flex-wrap">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isRemote}
                  onChange={(e) => setIsRemote(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500 cursor-pointer"
                />
                <span>Remote / Work From Home</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500 cursor-pointer"
                />
                <span className="text-red-600">Urgent Requirement ⚡</span>
              </label>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={handleNext}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CANDIDATE SPECIFICATIONS */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-600" />
              Step 2: Candidate Specifications & Eligibility
            </h3>

            {/* Experience min/max */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="exp-min" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Min. Experience (Years) *
                </label>
                <input
                  id="exp-min"
                  type="number"
                  required
                  min="0"
                  value={experienceMin}
                  onChange={(e) => setExperienceMin(e.target.value)}
                  placeholder="0 for fresher"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>

              <div>
                <label htmlFor="exp-max" className="block text-sm font-semibold text-gray-700 mb-1.5 flex justify-between">
                  <span>Max. Experience</span>
                  <span className="text-xs text-gray-400 font-normal">Optional</span>
                </label>
                <input
                  id="exp-max"
                  type="number"
                  min="0"
                  value={experienceMax}
                  onChange={(e) => setExperienceMax(e.target.value)}
                  placeholder="e.g. 5"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>
            </div>

            {/* Salary min/max */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="sal-min" className="block text-sm font-semibold text-gray-700 mb-1.5 flex justify-between">
                  <span>Min. Salary (Monthly INR)</span>
                  <span className="text-xs text-gray-400 font-normal">Optional</span>
                </label>
                <input
                  id="sal-min"
                  type="number"
                  min="1000"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  placeholder="e.g. 15000"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>

              <div>
                <label htmlFor="sal-max" className="block text-sm font-semibold text-gray-700 mb-1.5 flex justify-between">
                  <span>Max. Salary (Monthly INR)</span>
                  <span className="text-xs text-gray-400 font-normal">Optional</span>
                </label>
                <input
                  id="sal-max"
                  type="number"
                  min="1000"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  placeholder="e.g. 25000"
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
                />
              </div>
            </div>

            {/* Education and Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="education" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Education Required *
                </label>
                <select
                  id="education"
                  required
                  value={educationRequired}
                  onChange={(e) => setEducationRequired(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white"
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="gender" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Gender Preference *
                </label>
                <select
                  id="gender"
                  required
                  value={genderPreference}
                  onChange={(e) => setGenderPreference(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white"
                >
                  {GENDER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shift" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Shift type *
                </label>
                <select
                  id="shift"
                  required
                  value={shiftType}
                  onChange={(e) => setShiftType(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-800 text-sm bg-white"
                >
                  {SHIFT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Languages checkbox list */}
            <div>
              <span className="block text-sm font-semibold text-gray-700 mb-2">
                Languages Required
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50/50 p-4 border border-gray-150 rounded-2xl">
                {INDIAN_LANGUAGES.slice(0, 8).map((lang) => (
                  <label key={lang} className="flex items-center gap-2 cursor-pointer font-medium text-xs text-gray-650">
                    <input
                      type="checkbox"
                      checked={selectedLanguages.includes(lang)}
                      onChange={() => handleLanguageToggle(lang)}
                      className="h-3.5 w-3.5 text-brand-600 border-gray-300 rounded focus:ring-brand-500 cursor-pointer"
                    />
                    <span>{lang}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* DYNAMIC SCREENING QUESTIONS */}
            {(isBpoCategory || isDeliveryCategory || isOfficeCategory || isItiCategory) && (
              <div className="bg-brand-50/30 border border-brand-100 rounded-3xl p-5 space-y-4">
                <span className="block font-bold text-gray-800 font-display text-sm flex items-center gap-1.5">
                  🎯 Custom screening questions for {activeRole?.name || "this category"}
                </span>

                {isBpoCategory && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">BPO Designation</label>
                      <select
                        value={bpoDesignation}
                        onChange={(e) => setBpoDesignation(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Inbound Customer Support">Inbound Customer Support</option>
                        <option value="Outbound Sales / Telecalling">Outbound Sales / Telecalling</option>
                        <option value="Blended (Voice & Chat)">Blended (Voice & Chat)</option>
                        <option value="Non-Voice / Back Office">Non-Voice / Back Office</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">MS Excel proficiency</label>
                      <select
                        value={excelSkilled}
                        onChange={(e) => setExcelSkilled(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Basic (Data Entry)">Basic (Data Entry)</option>
                        <option value="Advanced (VLOOKUP, Pivot)">Advanced (VLOOKUP, Pivot)</option>
                        <option value="Not Required">Not Required</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">DRA (Debt Recovery Agent) Certified?</label>
                      <select
                        value={draCertified}
                        onChange={(e) => setDraCertified(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes (Active DRA License)">Yes (Active DRA License)</option>
                        <option value="No / Not required">No / Not required</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Passport Requirement</label>
                      <select
                        value={bpoPassport}
                        onChange={(e) => setBpoPassport(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Must have active Passport">Must have active Passport</option>
                        <option value="Not Required">Not Required</option>
                      </select>
                    </div>
                  </div>
                )}

                {isDeliveryCategory && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Owns Bike/2-Wheeler?</label>
                      <select
                        value={deliveryBike}
                        onChange={(e) => setDeliveryBike(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes (Mandatory)">Yes (Mandatory)</option>
                        <option value="No / Company provided bike">No / Company provided bike</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Driving License required</label>
                      <select
                        value={deliveryLicense}
                        onChange={(e) => setDeliveryLicense(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="2-Wheeler License">2-Wheeler License</option>
                        <option value="LMV (Car/Auto) License">LMV (Car/Auto) License</option>
                        <option value="HMV (Heavy Vehicle) License">HMV (Heavy Vehicle) License</option>
                        <option value="Learner/Not mandatory">Learner/Not mandatory</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Android Smart Phone?</label>
                      <select
                        value={deliveryPhone}
                        onChange={(e) => setDeliveryPhone(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes, mandatory (Version 9.0+)">Yes, mandatory (Version 9.0+)</option>
                        <option value="Not Required">Not Required</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Bag / Security Deposit (Refundable)</label>
                      <select
                        value={deliveryDeposit}
                        onChange={(e) => setDeliveryDeposit(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="₹0 (No charges at all)">₹0 (No charges at all)</option>
                        <option value="Refundable security deposit for bag/T-shirt">Refundable security deposit for bag/T-shirt</option>
                      </select>
                    </div>
                  </div>
                )}

                {isOfficeCategory && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Min. Typing Speed (WPM)</label>
                      <select
                        value={officeTyping}
                        onChange={(e) => setOfficeTyping(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Above 30 WPM">Above 30 WPM</option>
                        <option value="Above 40 WPM">Above 40 WPM</option>
                        <option value="Not Required">Not Required</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">MS Office / Excel Proficiency</label>
                      <select
                        value={officeExcel}
                        onChange={(e) => setOfficeExcel(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Basic (Typing & Formatting)">Basic (Typing & Formatting)</option>
                        <option value="Intermediate (Formulas, Sorting)">Intermediate (Formulas, Sorting)</option>
                        <option value="Advanced (Macros, VBA, Pivot)">Advanced (Macros, VBA, Pivot)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Spoken English Level</label>
                      <select
                        value={officeEnglish}
                        onChange={(e) => setOfficeEnglish(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Basic conversation">Basic conversation</option>
                        <option value="Fluent English required">Fluent English required</option>
                        <option value="Not required / Hindi is fine">Not required / Hindi is fine</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Laptop & Home Wi-Fi Setup</label>
                      <select
                        value={officeLaptop}
                        onChange={(e) => setOfficeLaptop(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes, mandatory (For WFH/Hybrid)">Yes, mandatory (For WFH/Hybrid)</option>
                        <option value="Not required (Office provided)">Not required (Office provided)</option>
                      </select>
                    </div>
                  </div>
                )}

                {isItiCategory && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">ITI / Diploma Certificate</label>
                      <select
                        value={itiCertified}
                        onChange={(e) => setItiCertified(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Mandatory ITI/Diploma in respective trade">Mandatory ITI/Diploma in respective trade</option>
                        <option value="Not mandatory (Practical skills count)">Not mandatory (Practical skills count)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Safety Gear Awareness?</label>
                      <select
                        value={itiSafety}
                        onChange={(e) => setItiSafety(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes (Must know how to use PPE/Helmet/Gloves)">Yes (Must know how to use PPE/Helmet/Gloves)</option>
                        <option value="Training will be provided">Training will be provided</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Heavy Lifting Capability</label>
                      <select
                        value={itiLifting}
                        onChange={(e) => setItiLifting(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Yes (Able to lift 20kg+)">Yes (Able to lift 20kg+)</option>
                        <option value="Not Required">Not Required</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-650 mb-1">Own Hand Tools / Kits?</label>
                      <select
                        value={itiTools}
                        onChange={(e) => setItiTools(e.target.value)}
                        className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-800"
                      >
                        <option value="">Select Option</option>
                        <option value="Must bring own standard toolset">Must bring own standard toolset</option>
                        <option value="Company will provide entire toolkit">Company will provide entire toolkit</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={handlePrev}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: JOB DESCRIPTION & RECRUITER INFO */}
        {step === 3 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-50 pb-2 flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-brand-600" />
              Step 3: Description & Recruiters details
            </h3>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Job Description *
              </label>
              <textarea
                id="description"
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key responsibilities (e.g. 'Looking for an active female Telecaller. Candidate will make outgoing calls to prospective clients, explain service packages, and log feedback in MS Excel...')"
                className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
              ></textarea>
            </div>

            {/* Requirements */}
            <div>
              <label htmlFor="requirements" className="block text-sm font-semibold text-gray-700 mb-1.5 flex justify-between">
                <span>Specific Requirements / Skills</span>
                <span className="text-xs text-gray-400 font-normal">Optional</span>
              </label>
              <textarea
                id="requirements"
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="e.g. 'Must have laptop and active WiFi connection. Excellent spoken English is required...'"
                className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
              ></textarea>
            </div>

            {/* Benefits */}
            <div>
              <label htmlFor="benefits" className="block text-sm font-semibold text-gray-700 mb-1.5 flex justify-between">
                <span>Benefits & Perks</span>
                <span className="text-xs text-gray-400 font-normal">Optional</span>
              </label>
              <textarea
                id="benefits"
                rows={2}
                value={benefits}
                onChange={(e) => setBenefits(e.target.value)}
                placeholder="e.g. 'Provident Fund (PF), Medical Insurance coverage, Travel allowances, Annual bonus...'"
                className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-gray-900 placeholder-gray-400 text-sm"
              ></textarea>
            </div>

            {/* Recruiter details */}
            <div className="bg-gray-50 border border-gray-150 rounded-3xl p-5 space-y-4">
              <span className="block font-bold text-gray-800 font-display text-sm">
                Recruiter Contact Details (Revealed ONLY to registered Seekers)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-bold text-gray-650 mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="contact-whatsapp" className="block text-xs font-bold text-gray-650 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    id="contact-whatsapp"
                    type="tel"
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label htmlFor="contact-email" className="block text-xs font-bold text-gray-650 mb-1">
                    Contact Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. careers@company.com"
                    className="block w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Show contact toggle */}
              <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                <div>
                  <span className="block text-xs font-bold text-gray-850">Verify & Reveal Contacts</span>
                  <span className="block text-[10px] text-gray-400">Keep contacts visible to verified seekers only (recommended for safety).</span>
                </div>
                <input
                  type="checkbox"
                  checked={showContact}
                  onChange={(e) => setShowContact(e.target.checked)}
                  className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500 cursor-pointer"
                />
              </div>
            </div>

            {/* PRICING COMPARISON PANEL */}
            <div className="border border-emerald-100 rounded-3xl bg-emerald-50/30 overflow-hidden shadow-xs">
              <div className="bg-emerald-600 text-white px-5 py-3 flex items-center justify-between">
                <span className="font-bold text-xs font-display">🌟 DesiJobs.in — 100% Free Forever Promise</span>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">Community Funded</span>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <span className="block text-xs font-bold text-emerald-800">Why are we free?</span>
                  <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                    DesiJobs is built as an open-source initiative to help millions of Indian youth find verified blue-collar and entry-level jobs without getting scammed. We do NOT charge recruiters or job seekers, and we pledge to remain free forever.
                  </p>
                  <ul className="text-[11px] text-emerald-950 font-semibold space-y-1">
                    <li className="flex items-center gap-1.5 text-emerald-700">✓ Free Unlimited Seeker Contacts</li>
                    <li className="flex items-center gap-1.5 text-emerald-700">✓ Direct WhatsApp & Call Connections</li>
                    <li className="flex items-center gap-1.5 text-emerald-700">✓ High visibility for urgent needs</li>
                  </ul>
                </div>
                <div className="bg-white/80 border border-emerald-100/50 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="block text-xs font-bold text-gray-800 mb-1">Pricing Comparison</span>
                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex justify-between border-b border-gray-100 pb-1">
                        <span className="text-gray-500 font-medium">Other portals (Apna/Quikr/Naukri)</span>
                        <span className="text-red-600 font-bold">₹999 - ₹2,999 / post</span>
                      </div>
                      <div className="flex justify-between pb-1 text-emerald-700 font-bold">
                        <span>DesiJobs Trust Pack</span>
                        <span>₹0 (Free Forever)</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-[10px] text-gray-400 italic">
                    * No credit card needed. No hidden paywalls. Direct connect.
                  </div>
                </div>
              </div>
            </div>

            {/* CRITICAL ANTI FRAUD CHECKS */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-red-800">
              <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <span>
                <strong>Hiring Policy Agreement</strong>: By posting this job ad, you confirm that this position does not require candidates to pay fees or deposits. DesiJobs.in actively checks descriptions; any fraud attempts will result in permanent IP suspension and automated legal reports to CyberCell India.
              </span>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={handlePrev}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go Back</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-8 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/10 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Publish Free Job Ad</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
