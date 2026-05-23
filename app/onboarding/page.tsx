"use client";
import React, { useEffect, useState, Suspense as ReactSuspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createUserRecord } from "@/lib/actions/auth";
import { updateSeekerProfile, saveSeekerSkills } from "@/lib/actions/seeker";
import { getPresignedUploadUrl } from "@/lib/r2/upload";
import { useToast } from "@/components/ui/toaster";
import LocationSelector from "@/components/jobs/LocationSelector";
import { City, Skill } from "@/lib/supabase/types";
import { EDUCATION_LEVELS } from "@/lib/data/salary-brackets";
import { 
  Briefcase, 
  User, 
  Building2, 
  Phone, 
  CheckCircle2, 
  Languages, 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  Sparkles, 
  Smile,
  DollarSign,
  FileText,
  Search as SearchIcon,
  Plus,
  Trash2,
  Upload
} from "lucide-react";

interface ExperienceItem {
  companyName: string;
  jobTitle: string;
  salary: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  isCurrent: boolean;
  description: string;
  certificateUrl?: string;
  certificateFilename?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  computer: "Computer / Office",
  bpo: "BPO / Call Centre",
  sales: "Sales & Marketing",
  tech: "Tech & Software",
  finance: "Accounts & Finance",
  delivery: "Logistics & Driving",
  trades: "ITI & Trades",
  hospitality: "Hospitality & Hotel",
  security: "Security Guard",
  healthcare: "Medical / Nurse",
  education: "Teaching & School",
  design: "Creative & Design",
  communication: "Languages",
  other: "Other"
};

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRole = searchParams.get("role");
  const { toast } = useToast();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);

  // Lists from Database
  const [allCities, setAllCities] = useState<City[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);

  // Wizard Step
  const [step, setStep] = useState(1);

  // Step 1: Goal Select
  const [role, setRole] = useState<"seeker" | "employer" | null>(null);

  // Step 2: Personal Profile (Common)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [language, setLanguage] = useState("English");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other" | "prefer_not" | null>(null);

  // Step 3 (Seeker): Education & Experience Timeline
  const [isFresher, setIsFresher] = useState(true);
  const [experienceYears, setExperienceYears] = useState("0");
  const [lastJobTitle, setLastJobTitle] = useState("");
  const [educationLevel, setEducationLevel] = useState("12th Pass");
  const [currentSalary, setCurrentSalary] = useState("");
  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    { companyName: "", jobTitle: "", salary: "", startMonth: "1", startYear: "2025", endMonth: "", endYear: "", isCurrent: false, description: "" }
  ]);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  // Step 3 (Employer): Company Profile
  const [companyName, setCompanyName] = useState("");
  const [companySize, setCompanySize] = useState("1-10");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyBio, setCompanyBio] = useState("");
  const [companyGstin, setCompanyGstin] = useState("");

  // Step 4 (Seeker): Preferences & Skills
  const [expectedSalary, setExpectedSalary] = useState("");
  const [preferredJobType, setPreferredJobType] = useState("full_time");
  const [shiftPreference, setShiftPreference] = useState("any");
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [skillsSearch, setSkillsSearch] = useState("");
  const [selectedSkillCategory, setSelectedSkillCategory] = useState("all");

  // Check auth and existing record
  useEffect(() => {
    // 4-second safety backup timer to resolve infinite spinner hangs
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 4000);

    const checkSession = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !session) {
          clearTimeout(safetyTimer);
          toast({
            title: "Access Denied",
            description: "Please sign in to access onboarding.",
            variant: "destructive",
          });
          router.push("/login");
          return;
        }

        setAuthUserId(session.user.id);
        setAuthUserEmail(session.user.email || null);

        // Pre-select role from registration metadata or query parameters
        const userTypeFromMeta = session.user.user_metadata?.user_type;
        const initialRole = (queryRole === "employer" || queryRole === "seeker")
          ? queryRole
          : (userTypeFromMeta === "employer" || userTypeFromMeta === "seeker")
          ? userTypeFromMeta
          : null;

        if (initialRole) {
          setRole(initialRole);
          setStep(2); // skip step 1
        }

        // Fetch static/seed lists
        const [citiesRes, skillsRes, userRes] = await Promise.all([
          supabase.from("cities").select("*").order("name"),
          supabase.from("skills").select("*").order("name"),
          supabase.from("users").select("user_type").eq("id", session.user.id).single()
        ]);

        if (citiesRes.error) console.error("Error fetching cities:", citiesRes.error);
        else if (citiesRes.data) setAllCities(citiesRes.data);

        if (skillsRes.error) console.error("Error fetching skills:", skillsRes.error);
        else if (skillsRes.data) setAllSkills(skillsRes.data);

        clearTimeout(safetyTimer);

        if (userRes.data) {
          // User already has a profile! Send them to dashboard
          const dest = userRes.data.user_type === "admin"
            ? "/admin/dashboard"
            : userRes.data.user_type === "employer"
            ? "/employer/dashboard"
            : "/seeker/dashboard";
          router.push(dest);
        } else {
          setLoading(false);
        }
      } catch (err: any) {
        clearTimeout(safetyTimer);
        console.error("Onboarding session check error:", err);
        toast({
          title: "Connection Error",
          description: "Failed to load onboarding. Please check your internet or try again.",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    checkSession();
    return () => clearTimeout(safetyTimer);
  }, [supabase, router, toast, queryRole]);

  // Copy phone to WhatsApp if checked
  useEffect(() => {
    if (sameAsPhone) {
      setWhatsapp(phone);
    }
  }, [phone, sameAsPhone]);

  const addExperienceItem = () => {
    setExperiences([...experiences, { companyName: "", jobTitle: "", salary: "", startMonth: "1", startYear: "2025", endMonth: "", endYear: "", isCurrent: false, description: "" }]);
  };

  const removeExperienceItem = (index: number) => {
    if (experiences.length > 1) {
      setExperiences(experiences.filter((_, i) => i !== index));
    }
  };

  const handleCertificateUpload = async (index: number, file: File) => {
    try {
      setUploadingIndex(index);
      const { uploadUrl, publicUrl } = await getPresignedUploadUrl(file.name, file.type, "certificates");
      
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type
        },
        body: file
      });

      if (!uploadRes.ok) throw new Error("Upload failed");

      setExperiences(experiences.map((exp, i) => i === index ? { ...exp, certificateUrl: publicUrl, certificateFilename: file.name } : exp));
      toast({
        title: "Certificate Uploaded! 📄",
        description: `Successfully uploaded ${file.name}.`,
        variant: "success"
      });
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "Failed to upload experience certificate.",
        variant: "destructive"
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (!role) {
        toast({
          title: "Selection Required",
          description: "Please select whether you want to post a Job or find a Job.",
          variant: "destructive",
        });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!fullName.trim()) {
        toast({
          title: "Name Required",
          description: "Please enter your full name.",
          variant: "destructive",
        });
        return;
      }
      if (!selectedCity) {
        toast({
          title: "Location Required",
          description: "Please search and select your target city.",
          variant: "destructive",
        });
        return;
      }
      if (role === "seeker") {
        if (!gender) {
          toast({
            title: "Gender Required",
            description: "Please select your gender.",
            variant: "destructive",
          });
          return;
        }
      }
      setStep(3);
    } else if (step === 3) {
      if (role === "employer") {
        if (!companyName.trim()) {
          toast({
            title: "Company Name Required",
            description: "Please enter your business/company name.",
            variant: "destructive",
          });
          return;
        }
        // Employers are finished at Step 3!
        handleSubmit();
      } else {
        setStep(4);
      }
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSkillToggle = (skillId: number) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter(id => id !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      if (!authUserId) throw new Error("No authenticated session found.");

      // 1. Create Core User Registry
      await createUserRecord(
        authUserId,
        role!,
        fullName.trim(),
        phone.trim() || undefined,
        authUserEmail || undefined
      );

      // 2. Extra profile updates to users table
      const userUpdates = {
        whatsapp: (sameAsPhone ? phone.trim() : whatsapp.trim()) || null,
        city_id: selectedCity?.id || null,
        preferred_language: language,
        updated_at: new Date().toISOString()
      };

      const { error: userUpdateErr } = await supabase
        .from("users")
        .update(userUpdates)
        .eq("id", authUserId);

      if (userUpdateErr) throw userUpdateErr;

      // 3. Save role specific details
      if (role === "seeker") {
        // Update Seeker Profile
        await updateSeekerProfile(authUserId, {
          fullName: fullName.trim(),
          phone: phone.trim(),
          cityId: selectedCity?.id || null,
          headline: lastJobTitle ? `${lastJobTitle} seeking opportunities` : `${educationLevel} Seeker`,
          summary: `Job seeker from ${selectedCity?.name || "India"} with ${educationLevel} education looking for a ${preferredJobType} job.`,
          experienceYears: isFresher ? 0 : (parseInt(experienceYears) || 0),
          isFresher,
          currentSalary: currentSalary ? parseInt(currentSalary) : null,
          expectedSalaryMin: expectedSalary ? parseInt(expectedSalary) : null,
          expectedSalaryMax: expectedSalary ? Math.round(parseInt(expectedSalary) * 1.5) : null,
          noticePeriodDays: 0,
          educationLevel,
          gender,
          dateOfBirth: dob || null,
          isOpenToRemote: preferredJobType === "work_from_home",
          isOpenToRelocation: false,
          preferredJobType,
          languagesKnown: [language],
          shiftPreference,
        });

        // Save Seeker Skills
        if (selectedSkills.length > 0) {
          await saveSeekerSkills(authUserId, selectedSkills);
        }

        // Save Seeker Experience Timeline
        if (!isFresher && experiences.length > 0) {
          const expRows = experiences
            .filter(exp => exp.companyName.trim() && exp.jobTitle.trim())
            .map(exp => ({
              seeker_id: authUserId,
              company_name: exp.companyName.trim(),
              job_title: exp.jobTitle.trim(),
              salary: exp.salary ? parseInt(exp.salary) : null,
              start_month: parseInt(exp.startMonth) || 1,
              start_year: parseInt(exp.startYear) || 2025,
              end_month: exp.isCurrent ? null : (parseInt(exp.endMonth) || null),
              end_year: exp.isCurrent ? null : (parseInt(exp.endYear) || null),
              is_current: exp.isCurrent,
              description: exp.description.trim() || null,
              certificate_url: exp.certificateUrl || null,
              certificate_filename: exp.certificateFilename || null,
            }));

          if (expRows.length > 0) {
            const { error: expErr } = await supabase.from("seeker_experience").insert(expRows);
            if (expErr) console.error("Failed to save experience timeline:", expErr.message);
          }
        }
      } else if (role === "employer") {
        // Update Company Profile
        const { error: companyErr } = await supabase
          .from("companies")
          .update({
            company_name: companyName.trim(),
            company_size: companySize,
            website: companyWebsite.trim() || null,
            description: companyBio.trim() || null,
            gstin: companyGstin.trim() || null,
            city_id: selectedCity?.id || null,
          })
          .eq("id", authUserId);

        if (companyErr) throw companyErr;
      }

      toast({
        title: "Onboarding Complete! 🎉",
        description: `Welcome to DesiJobs, ${fullName}! Let's make things happen.`,
        variant: "success",
      });

      const dest = role === "employer" ? "/employer/dashboard" : "/seeker/dashboard";
      router.push(dest);
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Error Completing Onboarding",
        description: err.message || "Failed to finalize profile registry.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface py-24">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Configuring your workspace...</p>
        </div>
      </div>
    );
  }

  const totalSteps = role === "employer" ? 3 : 4;

  return (
    <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-surface">
      <div className="max-w-2xl mx-auto w-full">
        {/* Progress header */}
        <div className="text-center mb-8">
          <span className="h-12 w-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white font-bold font-display shadow-md shadow-brand-500/20 mx-auto mb-4">
            DJ
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight font-display">
            Welcome to DesiJobs.in
          </h1>
          <p className="mt-2 text-sm text-gray-500 font-medium leading-relaxed">
            Premium, Free, Anti-Scam Job portal in India. Complete onboarding to get started.
          </p>

          {/* Visual step progress */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {Array.from({ length: totalSteps }).map((_, index) => {
              const currentNum = index + 1;
              return (
                <div key={index} className="flex items-center">
                  <span className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    step >= currentNum ? "bg-brand-600 text-white shadow-xs" : "bg-gray-150 text-gray-400"
                  }`}>
                    {currentNum}
                  </span>
                  {currentNum < totalSteps && (
                    <div className={`w-8 h-0.5 mx-1 transition-all ${
                      step > currentNum ? "bg-brand-600" : "bg-gray-100"
                    }`}></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-white border border-gray-150 shadow-xl rounded-3xl p-6 sm:p-8">
          
          {/* STEP 1: Select Goal/Role */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-50 pb-2">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Step 1 of {totalSteps}</span>
                <h3 className="text-lg font-bold font-display text-gray-900">What is your primary goal?</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Seeker Option */}
                <button
                  type="button"
                  onClick={() => setRole("seeker")}
                  className={`relative flex flex-col items-start p-6 rounded-2xl border-2 text-left transition-all outline-hidden ${
                    role === "seeker"
                      ? "border-brand-600 bg-brand-50/30 shadow-md shadow-brand-100/50"
                      : "border-gray-200 hover:border-brand-200 hover:bg-gray-50/50"
                  }`}
                >
                  {role === "seeker" && (
                    <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-brand-600 fill-brand-100" />
                  )}
                  <span className={`p-3 rounded-xl mb-4 flex items-center justify-center ${
                    role === "seeker" ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    <User className="h-6 w-6" />
                  </span>
                  <span className="font-bold text-gray-900 mb-1">I want a Job</span>
                  <span className="text-xs text-gray-500 leading-relaxed font-medium">
                    Search free listings, submit fast applications, and get connected directly with recruiters via call/WhatsApp.
                  </span>
                </button>

                {/* Employer Option */}
                <button
                  type="button"
                  onClick={() => setRole("employer")}
                  className={`relative flex flex-col items-start p-6 rounded-2xl border-2 text-left transition-all outline-hidden ${
                    role === "employer"
                      ? "border-brand-600 bg-brand-50/30 shadow-md shadow-brand-100/50"
                      : "border-gray-200 hover:border-brand-200 hover:bg-gray-50/50"
                  }`}
                >
                  {role === "employer" && (
                    <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-brand-600 fill-brand-100" />
                  )}
                  <span className={`p-3 rounded-xl mb-4 flex items-center justify-center ${
                    role === "employer" ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    <Building2 className="h-6 w-6" />
                  </span>
                  <span className="font-bold text-gray-900 mb-1">I want to Hire</span>
                  <span className="text-xs text-gray-500 leading-relaxed font-medium">
                    Post 100% free jobs, get screening questions, compare pricing features, and contact job seekers instantly.
                  </span>
                </button>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm shadow-brand-500/10"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Personal Profile */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-gray-50 pb-2">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Step 2 of {totalSteps}</span>
                <h3 className="text-lg font-bold font-display text-gray-900">Personal Profile Settings</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* Preferred Language */}
                <div>
                  <label htmlFor="language" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                    <Languages className="h-3.5 w-3.5 text-gray-400" />
                    Preferred Language
                  </label>
                  <select
                    id="language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs bg-white font-semibold"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">हिन्दी (Hindi)</option>
                    <option value="Marathi">मराठी (Marathi)</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                    <option value="Telugu">తెలుగు (Telugu)</option>
                    <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                    <option value="Bengali">বাংলা (Bengali)</option>
                    <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                  </select>
                </div>

                {/* Target City */}
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    Target Job City / Location *
                  </label>
                  <div className="border border-gray-200 rounded-xl">
                    <LocationSelector cities={allCities} onSelect={(city) => setSelectedCity(city)} />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    Mobile Number (Optional)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <label htmlFor="whatsapp" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1 justify-between">
                    <span className="flex items-center gap-1">🛡️ WhatsApp (Optional)</span>
                    <label className="flex items-center gap-1 text-[10px] font-normal cursor-pointer text-brand-600">
                      <input
                        type="checkbox"
                        checked={sameAsPhone}
                        onChange={(e) => setSameAsPhone(e.target.checked)}
                        className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 cursor-pointer h-3 w-3"
                      />
                      <span>Same as Mobile</span>
                    </label>
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    disabled={sameAsPhone}
                    value={sameAsPhone ? phone : whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold disabled:bg-gray-50 disabled:opacity-80"
                  />
                </div>

                {/* Seeker specifics: Date of Birth and Gender */}
                {role === "seeker" && (
                  <>
                    <div>
                      <label htmlFor="dob" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                        Date of Birth (Optional)
                      </label>
                      <input
                        id="dob"
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs bg-white font-semibold"
                      />
                    </div>

                    <div>
                      <label htmlFor="gender" className="block text-xs font-bold text-gray-650 mb-1.5">
                        Gender Preference *
                      </label>
                      <select
                        id="gender"
                        required
                        value={gender || ""}
                        onChange={(e) => setGender(e.target.value as any)}
                        className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs bg-white font-semibold"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer_not">Prefer not to say</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-between pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm shadow-brand-500/10"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 (Seeker): Education & Experience Timeline */}
          {step === 3 && role === "seeker" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-gray-50 pb-2">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Step 3 of {totalSteps}</span>
                <h3 className="text-lg font-bold font-display text-gray-900">Education & Working Timeline</h3>
              </div>

              {/* Highest Education */}
              <div>
                <label htmlFor="education" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                  <GraduationCap className="h-4.5 w-4.5 text-brand-600" />
                  Highest Education Level *
                </label>
                <select
                  id="education"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs bg-white font-semibold"
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              {/* Fresher vs Experience Toggles */}
              <div>
                <label className="block text-xs font-bold text-gray-650 mb-2">Are you a Fresher or Experienced?</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFresher(true);
                      setExperienceYears("0");
                    }}
                    className={`p-4 border-2 rounded-2xl text-center font-bold text-xs transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      isFresher 
                        ? "border-brand-600 bg-brand-50/20 text-brand-700 shadow-sm" 
                        : "border-gray-200 text-gray-500 hover:border-brand-200 hover:bg-gray-50/30"
                    }`}
                  >
                    <span className="text-xl">🌱</span>
                    <span>Fresher (No Experience)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFresher(false)}
                    className={`p-4 border-2 rounded-2xl text-center font-bold text-xs transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      !isFresher 
                        ? "border-brand-600 bg-brand-50/20 text-brand-700 shadow-sm" 
                        : "border-gray-200 text-gray-500 hover:border-brand-200 hover:bg-gray-50/30"
                    }`}
                  >
                    <span className="text-xl">💼</span>
                    <span>Experienced (1+ Years)</span>
                  </button>
                </div>
              </div>

              {/* Working Timeline Builder */}
              {!isFresher && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <label className="block text-xs font-bold text-gray-650 flex items-center gap-1">
                      <Briefcase className="h-4.5 w-4.5 text-brand-600" />
                      Build Your Working Timeline
                    </label>
                    <span className="text-[10px] text-gray-400 font-semibold">Start with your first/previous job</span>
                  </div>

                  {experiences.map((exp, idx) => (
                    <div key={idx} className="relative bg-gray-50/50 border border-gray-150 rounded-2xl p-5 space-y-4">
                      {/* Card Header */}
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-extrabold text-brand-700 bg-brand-50 border border-brand-100 px-2.5 py-0.5 rounded-lg">
                          Job #{idx + 1} Details
                        </span>
                        {experiences.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeExperienceItem(idx)}
                            className="text-gray-400 hover:text-red-650 transition-colors p-1"
                            title="Remove this job"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Company Name */}
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-1">Company / Employer Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Zomato, Kirana Shop, TCS"
                            value={exp.companyName}
                            onChange={(e) => {
                              const next = [...experiences];
                              next[idx].companyName = e.target.value;
                              setExperiences(next);
                            }}
                            className="block w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold"
                          />
                        </div>

                        {/* Job Title */}
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-1">Job Title / Role</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Delivery Partner, Telecaller"
                            value={exp.jobTitle}
                            onChange={(e) => {
                              const next = [...experiences];
                              next[idx].jobTitle = e.target.value;
                              setExperiences(next);
                              if (idx === experiences.length - 1) {
                                setLastJobTitle(e.target.value);
                              }
                            }}
                            className="block w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold"
                          />
                        </div>

                        {/* Salary (Monthly) */}
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-1 flex items-center gap-0.5">
                            <DollarSign className="h-3 w-3 text-gray-400" />
                            Monthly Salary (INR)
                          </label>
                          <input
                            type="number"
                            placeholder="e.g. 15000"
                            value={exp.salary}
                            onChange={(e) => {
                              const next = [...experiences];
                              next[idx].salary = e.target.value;
                              setExperiences(next);
                              if (idx === experiences.length - 1) {
                                setCurrentSalary(e.target.value);
                              }
                            }}
                            className="block w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold"
                          />
                        </div>

                        {/* Experience Certificate */}
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-1 flex items-center justify-between">
                            <span>Experience Letter (Optional)</span>
                            <span className="text-[9px] text-brand-650 font-bold">📄 PDF / Image</span>
                          </label>
                          {exp.certificateUrl ? (
                            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-xs">
                              <span className="truncate text-emerald-800 font-bold max-w-[150px]">{exp.certificateFilename}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...experiences];
                                  delete next[idx].certificateUrl;
                                  delete next[idx].certificateFilename;
                                  setExperiences(next);
                                }}
                                className="text-emerald-700 hover:text-emerald-900 font-bold text-[10px]"
                              >
                                Clear
                              </button>
                            </div>
                          ) : (
                            <div className="relative">
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                disabled={uploadingIndex !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleCertificateUpload(idx, file);
                                }}
                                className="hidden"
                                id={`cert-file-${idx}`}
                              />
                              <label
                                htmlFor={`cert-file-${idx}`}
                                className="flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-white border border-gray-200 hover:border-brand-300 rounded-xl text-xs text-gray-650 font-bold cursor-pointer transition-colors"
                              >
                                {uploadingIndex === idx ? (
                                  <div className="h-4 w-4 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                  <Upload className="h-3.5 w-3.5 text-gray-400" />
                                )}
                                <span>Upload Certificate</span>
                              </label>
                            </div>
                          )}
                        </div>

                        {/* Timeline Date Range */}
                        <div className="col-span-1 sm:col-span-2 grid grid-cols-2 gap-3 bg-white p-3.5 border border-gray-150 rounded-xl">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Start Date</label>
                            <div className="flex gap-1.5">
                              <select
                                value={exp.startMonth}
                                onChange={(e) => {
                                  const next = [...experiences];
                                  next[idx].startMonth = e.target.value;
                                  setExperiences(next);
                                }}
                                className="flex-1 bg-white border border-gray-200 rounded-lg py-1.5 text-[11px] font-bold text-gray-800"
                              >
                                {Array.from({ length: 12 }).map((_, m) => (
                                  <option key={m + 1} value={m + 1}>{m + 1}</option>
                                ))}
                              </select>
                              <select
                                value={exp.startYear}
                                onChange={(e) => {
                                  const next = [...experiences];
                                  next[idx].startYear = e.target.value;
                                  setExperiences(next);
                                }}
                                className="flex-1 bg-white border border-gray-200 rounded-lg py-1.5 text-[11px] font-bold text-gray-800"
                              >
                                {Array.from({ length: 26 }).map((_, y) => {
                                  const yr = 2026 - y;
                                  return <option key={yr} value={yr}>{yr}</option>;
                                })}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1 flex justify-between items-center">
                              <span>End Date</span>
                              <label className="flex items-center gap-1 cursor-pointer font-normal text-brand-600 text-[9px] lowercase">
                                <input
                                  type="checkbox"
                                  checked={exp.isCurrent}
                                  onChange={(e) => {
                                    const next = [...experiences];
                                    next[idx].isCurrent = e.target.checked;
                                    setExperiences(next);
                                  }}
                                  className="rounded border-gray-300 text-brand-600 h-2.5 w-2.5"
                                />
                                <span>Current</span>
                              </label>
                            </label>
                            
                            {!exp.isCurrent ? (
                              <div className="flex gap-1.5">
                                <select
                                  value={exp.endMonth}
                                  onChange={(e) => {
                                    const next = [...experiences];
                                    next[idx].endMonth = e.target.value;
                                    setExperiences(next);
                                  }}
                                  className="flex-1 bg-white border border-gray-200 rounded-lg py-1.5 text-[11px] font-bold text-gray-800"
                                >
                                  <option value="">Month</option>
                                  {Array.from({ length: 12 }).map((_, m) => (
                                    <option key={m + 1} value={m + 1}>{m + 1}</option>
                                  ))}
                                </select>
                                <select
                                  value={exp.endYear}
                                  onChange={(e) => {
                                    const next = [...experiences];
                                    next[idx].endYear = e.target.value;
                                    setExperiences(next);
                                  }}
                                  className="flex-1 bg-white border border-gray-200 rounded-lg py-1.5 text-[11px] font-bold text-gray-800"
                                >
                                  <option value="">Year</option>
                                  {Array.from({ length: 26 }).map((_, y) => {
                                    const yr = 2026 - y;
                                    return <option key={yr} value={yr}>{yr}</option>;
                                  })}
                                </select>
                              </div>
                            ) : (
                              <div className="bg-emerald-50 border border-emerald-100 rounded-lg py-1 px-3 text-[11px] font-bold text-emerald-800 text-center h-8 flex items-center justify-center">
                                Currently Working Here
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addExperienceItem}
                    className="w-full py-3 border-2 border-dashed border-gray-200 hover:border-brand-300 rounded-2xl text-xs text-brand-700 font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Another Work History / Job</span>
                  </button>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm shadow-brand-500/10"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 (Employer): Company Profile */}
          {step === 3 && role === "employer" && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-gray-50 pb-2">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Step 3 of {totalSteps}</span>
                <h3 className="text-lg font-bold font-display text-gray-900">Employer Company Settings</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Company Name */}
                <div>
                  <label htmlFor="companyName" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Company / Organization Name *
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Tata Consultancy Services, or Local Kirana Store"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* Company Size */}
                <div>
                  <label htmlFor="companySize" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Organization Size
                  </label>
                  <select
                    id="companySize"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-50/20 text-xs bg-white font-semibold"
                  >
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201-500">201-500 Employees</option>
                    <option value="500+">500+ Employees</option>
                  </select>
                </div>

                {/* Company Website */}
                <div>
                  <label htmlFor="website" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Company Website (Optional)
                  </label>
                  <input
                    id="website"
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="e.g. https://www.company.com"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* GSTIN */}
                <div>
                  <label htmlFor="gstin" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center justify-between">
                    <span>GSTIN Number (Optional)</span>
                    <span className="text-[10px] text-brand-650 font-extrabold uppercase shrink-0">📍 Boosts Trust</span>
                  </label>
                  <input
                    id="gstin"
                    type="text"
                    value={companyGstin}
                    onChange={(e) => setCompanyGstin(e.target.value)}
                    placeholder="e.g. 22AAAAA0000A1Z5"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* Description */}
                <div className="col-span-1 sm:col-span-2">
                  <label htmlFor="bio" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Brief Company Description / Bio
                  </label>
                  <textarea
                    id="bio"
                    rows={3}
                    value={companyBio}
                    onChange={(e) => setCompanyBio(e.target.value)}
                    placeholder="e.g. 'We are a logistics and delivery company supplying FMCG goods across Mumbai. Established in 2021...'"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-450 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  ></textarea>
                </div>
              </div>

              {/* Recruitment trust pack badge */}
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-emerald-800">
                <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5 animate-pulse" />
                <span>
                  <strong>₹0 Free Forever Model</strong>: DesiJobs is powered by community donations. You can post unlimited jobs, contact matching seekers directly on WhatsApp, and use category screening questions with zero fees.
                </span>
              </div>

              <div className="flex justify-between pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleNext}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-8 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-brand-500/10 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Complete Onboarding</span>
                      <CheckCircle2 className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 (Seeker): Job Preferences & Skills Checkboxes */}
          {step === 4 && role === "seeker" && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-gray-50 pb-2">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Step 4 of {totalSteps}</span>
                <h3 className="text-lg font-bold font-display text-gray-900">Job Preferences & Key Skills</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Expected salary */}
                <div>
                  <label htmlFor="expSal" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    Expected Monthly Salary *
                  </label>
                  <input
                    id="expSal"
                    type="number"
                    required
                    value={expectedSalary}
                    onChange={(e) => setExpectedSalary(e.target.value)}
                    placeholder="e.g. 18000"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold"
                  />
                </div>

                {/* Job type */}
                <div>
                  <label htmlFor="prefJobType" className="block text-xs font-bold text-gray-650 mb-1.5 flex items-center gap-1">
                    <Briefcase className="h-4 w-4 text-gray-400" />
                    Preferred Job Type
                  </label>
                  <select
                    id="prefJobType"
                    value={preferredJobType}
                    onChange={(e) => setPreferredJobType(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-50/20 text-xs bg-white font-semibold"
                  >
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="work_from_home">Work From Home / Remote</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                    <option value="freelance">Freelance</option>
                  </select>
                </div>

                {/* Shift Preference */}
                <div>
                  <label htmlFor="shiftPref" className="block text-xs font-bold text-gray-650 mb-1.5">
                    Shift Preference
                  </label>
                  <select
                    id="shiftPref"
                    value={shiftPreference}
                    onChange={(e) => setShiftPreference(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-brand-50/20 text-xs bg-white font-semibold"
                  >
                    <option value="any">Any / Rotational</option>
                    <option value="morning">Day / Morning Shift</option>
                    <option value="evening">Evening Shift</option>
                    <option value="night">Night Shift</option>
                  </select>
                </div>
              </div>

              {/* Skills Selector with Category Tabs and Search */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-gray-650 flex items-center gap-1.5 justify-between">
                  <span className="flex items-center gap-1">
                    <Smile className="h-4 w-4 text-brand-650" />
                    Select Your Key Skills (Select multiple)
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{selectedSkills.length} Selected</span>
                </label>

                {/* Search Input */}
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search skills (e.g. Tally, Excel, Cooking, Java)..."
                    value={skillsSearch}
                    onChange={(e) => setSkillsSearch(e.target.value)}
                    className="block w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                {/* Category Horizontal scroll tabs */}
                <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-thin select-none">
                  {Object.keys(CATEGORY_LABELS).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedSkillCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold border whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                        selectedSkillCategory === cat
                          ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                          : "bg-white text-gray-500 border-gray-200 hover:border-brand-200"
                      }`}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>

                {/* Filtered Grid list */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-gray-50/50 p-4 border border-gray-150 rounded-2xl max-h-48 overflow-y-auto">
                  {allSkills.filter(sk => {
                    const matchesCategory = selectedSkillCategory === "all" || sk.category === selectedSkillCategory;
                    const matchesSearch = sk.name.toLowerCase().includes(skillsSearch.toLowerCase());
                    return matchesCategory && matchesSearch;
                  }).length > 0 ? (
                    allSkills.filter(sk => {
                      const matchesCategory = selectedSkillCategory === "all" || sk.category === selectedSkillCategory;
                      const matchesSearch = sk.name.toLowerCase().includes(skillsSearch.toLowerCase());
                      return matchesCategory && matchesSearch;
                    }).map((sk) => {
                      const isChecked = selectedSkills.includes(sk.id);
                      return (
                        <label
                          key={sk.id}
                          className={`flex items-center gap-1.5 cursor-pointer p-2 rounded-xl border text-[11px] font-bold transition-all truncate select-none ${
                            isChecked
                              ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                              : "bg-white text-gray-650 border-gray-200 hover:bg-brand-100/50 hover:border-brand-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleSkillToggle(sk.id)}
                            className="sr-only"
                          />
                          <span className="shrink-0">{isChecked ? "✓" : "+"}</span>
                          <span className="truncate">{sk.name}</span>
                        </label>
                      );
                    })
                  ) : (
                    <div className="col-span-full py-6 text-center text-gray-400 text-[11px] font-bold">
                      No matching skills found. Try searching another term!
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="bg-gray-150 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-8 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-brand-500/10 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Complete Onboarding</span>
                      <CheckCircle2 className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <ReactSuspense fallback={
      <div className="flex-1 flex items-center justify-center bg-surface py-24">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading onboarding...</p>
        </div>
      </div>
    }>
      <OnboardingContent />
    </ReactSuspense>
  );
}
