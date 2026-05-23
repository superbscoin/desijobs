"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toaster";
import { 
  updateSeekerProfile, 
  addSeekerExperience, 
  deleteSeekerExperience, 
  addSeekerEducation, 
  deleteSeekerEducation, 
  saveSeekerSkills 
} from "@/lib/actions/seeker";
import { Building, Calendar, Plus, Trash2, CheckCircle, FileText, User, Briefcase, GraduationCap, Code, ArrowLeft, Save, AlertTriangle, Upload } from "lucide-react";
import Link from "next/link";
import { deleteAccount } from "@/lib/actions/account";

interface ProfileFormProps {
  userId: string;
  initialData: any;
  cities: any[];
  skills: any[];
  industries: any[];
}

export default function ProfileForm({ 
  userId, 
  initialData, 
  cities, 
  industries, 
  skills 
}: ProfileFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"personal" | "resume" | "experience" | "education" | "skills" | "account">("personal");
  const [submitting, setSubmitting] = useState(false);

  // Core & Profile Form State
  const [fullName, setFullName] = useState(initialData.user?.full_name || "");
  const [phone, setPhone] = useState(initialData.user?.phone || "");
  const [cityId, setCityId] = useState<number | null>(initialData.user?.city_id || null);
  const [headline, setHeadline] = useState(initialData.profile?.headline || "");
  const [summary, setSummary] = useState(initialData.profile?.summary || "");
  const [experienceYears, setExperienceYears] = useState(initialData.profile?.experience_years || 0);
  const [isFresher, setIsFresher] = useState(initialData.profile?.is_fresher || false);
  const [currentSalary, setCurrentSalary] = useState<number | null>(initialData.profile?.current_salary || null);
  const [expectedSalaryMin, setExpectedSalaryMin] = useState<number | null>(initialData.profile?.expected_salary_min || null);
  const [expectedSalaryMax, setExpectedSalaryMax] = useState<number | null>(initialData.profile?.expected_salary_max || null);
  const [noticePeriodDays, setNoticePeriodDays] = useState(initialData.profile?.notice_period_days || 0);
  const [educationLevel, setEducationLevel] = useState(initialData.profile?.education_level || "");
  const [gender, setGender] = useState<"male" | "female" | "other" | "prefer_not" | null>(initialData.profile?.gender || null);
  const [dateOfBirth, setDateOfBirth] = useState<string | null>(initialData.profile?.date_of_birth || null);
  const [isOpenToRemote, setIsOpenToRemote] = useState(initialData.profile?.is_open_to_remote || false);
  const [isOpenToRelocation, setIsOpenToRelocation] = useState(initialData.profile?.is_open_to_relocation || false);
  const [preferredJobType, setPreferredJobType] = useState<string | null>(initialData.profile?.preferred_job_type || "full_time");
  const [languagesKnown, setLanguagesKnown] = useState<string[]>(initialData.profile?.languages_known || []);
  const [shiftPreference, setShiftPreference] = useState<string | null>(initialData.profile?.shift_preference || "any");

  const [deleteLoading, setDeleteLoading] = useState(false);

  // Experience Form State (For Modal / Inline Add)
  const [showExpForm, setShowExpForm] = useState(false);
  const [expCompany, setExpCompany] = useState("");
  const [expTitle, setExpTitle] = useState("");
  const [expIndustry, setExpIndustry] = useState<number | null>(null);
  const [expCity, setExpCity] = useState<number | null>(null);
  const [expStartMonth, setExpStartMonth] = useState(1);
  const [expStartYear, setExpStartYear] = useState(new Date().getFullYear());
  const [expEndMonth, setExpEndMonth] = useState<number | null>(null);
  const [expEndYear, setExpEndYear] = useState<number | null>(null);
  const [expIsCurrent, setExpIsCurrent] = useState(false);
  const [expDesc, setExpDesc] = useState("");
  const [expSalary, setExpSalary] = useState("");
  const [expCertificateUrl, setExpCertificateUrl] = useState("");
  const [expCertificateFilename, setExpCertificateFilename] = useState("");
  const [uploadingExpIndex, setUploadingExpIndex] = useState(false);

  // Education Form State
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduDegree, setEduDegree] = useState("");
  const [eduField, setEduField] = useState("");
  const [eduStartYear, setEduStartYear] = useState(new Date().getFullYear() - 4);
  const [eduEndYear, setEduEndYear] = useState(new Date().getFullYear());
  const [eduIsCurrent, setEduIsCurrent] = useState(false);
  const [eduPercentage, setEduPercentage] = useState("");

  // Skills lists
  const [selectedSkills, setSelectedSkills] = useState<number[]>(
    initialData.skills?.map((sk: any) => sk.skill_id) || []
  );

  // Experience and Education Lists in State
  const [experienceList, setExperienceList] = useState<any[]>(initialData.experience || []);
  const [educationList, setEducationList] = useState<any[]>(initialData.education || []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await updateSeekerProfile(userId, {
        fullName,
        phone,
        cityId: cityId ? Number(cityId) : null,
        headline,
        summary,
        experienceYears: Number(experienceYears),
        isFresher,
        currentSalary: currentSalary ? Number(currentSalary) : null,
        expectedSalaryMin: expectedSalaryMin ? Number(expectedSalaryMin) : null,
        expectedSalaryMax: expectedSalaryMax ? Number(expectedSalaryMax) : null,
        noticePeriodDays: Number(noticePeriodDays),
        educationLevel,
        gender,
        dateOfBirth,
        isOpenToRemote,
        isOpenToRelocation,
        preferredJobType,
        languagesKnown,
        shiftPreference,
      });

      toast({
        title: "Resume Saved Successfully! 🎉",
        description: `Your profile score is now ${res.score}%. Keep updating to get matched faster!`,
        variant: "success",
      });
      
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Failed to save profile",
        description: err.message || "An error occurred while updating.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expCompany.trim() || !expTitle.trim()) {
      toast({ title: "Incomplete Fields", description: "Company Name and Job Title are required.", variant: "destructive" });
      return;
    }

    try {
      const newExp = await addSeekerExperience(userId, {
        companyName: expCompany,
        jobTitle: expTitle,
        industryId: expIndustry ? Number(expIndustry) : null,
        cityId: expCity ? Number(expCity) : null,
        startMonth: Number(expStartMonth),
        startYear: Number(expStartYear),
        endMonth: expEndMonth ? Number(expEndMonth) : null,
        endYear: expEndYear ? Number(expEndYear) : null,
        isCurrent: expIsCurrent,
        description: expDesc,
        salary: expSalary ? parseInt(expSalary) : null,
        certificateUrl: expCertificateUrl || null,
        certificateFilename: expCertificateFilename || null,
      });

      setExperienceList([newExp, ...experienceList]);
      setShowExpForm(false);
      
      // Reset Experience fields
      setExpCompany("");
      setExpTitle("");
      setExpDesc("");
      setExpIsCurrent(false);
      setExpSalary("");
      setExpCertificateUrl("");
      setExpCertificateFilename("");
      
      toast({ title: "Work Experience Added! 💼", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to Add Experience", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteExperience = async (id: number) => {
    try {
      await deleteSeekerExperience(userId, id);
      setExperienceList(experienceList.filter((exp) => exp.id !== id));
      toast({ title: "Experience Removed", variant: "success" });
    } catch (err: any) {
      toast({ title: "Delete Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduInstitution.trim()) {
      toast({ title: "Incomplete Fields", description: "Institution name is required.", variant: "destructive" });
      return;
    }

    try {
      const newEdu = await addSeekerEducation(userId, {
        institution: eduInstitution,
        degree: eduDegree,
        fieldOfStudy: eduField,
        startYear: Number(eduStartYear),
        endYear: Number(eduEndYear),
        isCurrent: eduIsCurrent,
        percentageOrCgpa: eduPercentage,
      });

      setEducationList([newEdu, ...educationList]);
      setShowEduForm(false);

      // Reset fields
      setEduInstitution("");
      setEduDegree("");
      setEduField("");
      setEduPercentage("");
      
      toast({ title: "Academic Record Added! 🎓", variant: "success" });
    } catch (err: any) {
      toast({ title: "Failed to Add Education", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteEducation = async (id: number) => {
    try {
      await deleteSeekerEducation(userId, id);
      setEducationList(educationList.filter((edu) => edu.id !== id));
      toast({ title: "Education Record Removed", variant: "success" });
    } catch (err: any) {
      toast({ title: "Delete Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleToggleSkill = (skillId: number) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter((id) => id !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  const handleSaveSkills = async () => {
    try {
      await saveSeekerSkills(userId, selectedSkills);
      toast({ title: "Professional Skills Saved! 🛠️", variant: "success" });
      router.refresh();
    } catch (err: any) {
      toast({ title: "Failed to Save Skills", description: err.message, variant: "destructive" });
    }
  };

  const months = [
    { value: 1, label: "Jan" },
    { value: 2, label: "Feb" },
    { value: 3, label: "Mar" },
    { value: 4, label: "Apr" },
    { value: 5, label: "May" },
    { value: 6, label: "Jun" },
    { value: 7, label: "Jul" },
    { value: 8, label: "Aug" },
    { value: 9, label: "Sep" },
    { value: 10, label: "Oct" },
    { value: 11, label: "Nov" },
    { value: 12, label: "Dec" },
  ];

  const educationLevels = [
    "Below 10th Standard",
    "10th Pass (SSC)",
    "12th Pass (HSC)",
    "Diploma / ITI",
    "Graduate / Bachelor Degree",
    "Post Graduate / Master Degree",
    "Doctorate (PhD)",
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link
            href="/seeker/dashboard"
            className="inline-flex items-center gap-1 text-xs text-gray-500 font-bold hover:text-brand-600 transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Candidate Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-gray-900 tracking-tight">
            Build Your Resume Profile
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-semibold mt-1">
            Complete details to get verified hiring badges and direct recruiter phone contacts.
          </p>
        </div>
      </div>

      {/* Premium Glass-style Tab controls */}
      <div className="flex flex-nowrap overflow-x-auto gap-2 bg-white border border-gray-200/50 p-2 rounded-2xl shadow-xs scrollbar-none">
        <button
          onClick={() => setActiveTab("personal")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "personal"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Core Bio Details</span>
        </button>

        <button
          onClick={() => setActiveTab("resume")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "resume"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Professional Preferences</span>
        </button>

        <button
          onClick={() => setActiveTab("experience")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "experience"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          <span>Work Experience ({experienceList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("education")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "education"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Education ({educationList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("skills")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "skills"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <Code className="h-4 w-4" />
          <span>Skills Selection ({selectedSkills.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("account")}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            activeTab === "account"
              ? "bg-brand-600 text-white shadow-xs"
              : "text-gray-500 hover:text-brand-600 hover:bg-brand-50/40"
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <span>Account Settings</span>
        </button>
      </div>

      {/* Core and Preferences Form */}
      {(activeTab === "personal" || activeTab === "resume") && (
        <form onSubmit={handleProfileSave} className="bg-white border border-gray-200/50 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          
          {activeTab === "personal" && (
            <div className="space-y-6">
              <h3 className="text-base font-bold text-gray-900 font-display border-b border-gray-50 pb-2">
                1. Core Candidate Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Candidate Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                {/* WhatsApp Phone */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    WhatsApp Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                {/* Preferred city */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Hiring Location (City)
                  </label>
                  <select
                    value={cityId || ""}
                    onChange={(e) => setCityId(e.target.value ? Number(e.target.value) : null)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="">Select current city</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}, {city.state}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Gender Identity
                  </label>
                  <select
                    value={gender || ""}
                    onChange={(e) => setGender((e.target.value || null) as any)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not">Prefer Not to Disclose</option>
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth || ""}
                    onChange={(e) => setDateOfBirth(e.target.value || null)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "resume" && (
            <div className="space-y-6">
              <h3 className="text-base font-bold text-gray-900 font-display border-b border-gray-50 pb-2">
                2. Professional Preferences & Resume Summary
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Headline */}
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Professional Headline (Quick Bio summary)
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Dedicated CNC Machine Operator with 3 Years Experience in Pune"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                {/* Professional summary */}
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Tell Recruiters About Your Experience (Professional Summary)
                  </label>
                  <textarea
                    rows={4}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Briefly describe what you do, machinery/tools you operate, skills, languages, and types of projects you worked on."
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  ></textarea>
                </div>

                {/* Experience level - Fresher toggle */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Are you a Fresher? (No previous jobs)
                  </label>
                  <select
                    value={isFresher ? "fresher" : "experienced"}
                    onChange={(e) => {
                      const fresh = e.target.value === "fresher";
                      setIsFresher(fresh);
                      if (fresh) setExperienceYears(0);
                    }}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="experienced">I have professional work experience</option>
                    <option value="fresher">I am a Fresher / Student / First-time Seeker</option>
                  </select>
                </div>

                {/* Experience Years */}
                {!isFresher && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                      Total Experience Years
                    </label>
                    <input
                      type="number"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      min={0}
                      max={40}
                      className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                    />
                  </div>
                )}

                {/* Education Level */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Highest Completed Education Level
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="">Select Education</option>
                    {educationLevels.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                {/* Preferred Job Type */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Preferred Job Type
                  </label>
                  <select
                    value={preferredJobType || ""}
                    onChange={(e) => setPreferredJobType(e.target.value || null)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="full_time">Full Time Position</option>
                    <option value="part_time">Part Time Position</option>
                    <option value="work_from_home">Work From Home / Remote</option>
                    <option value="internship">Internship / Trainee</option>
                    <option value="contract">Contract / Temp Basis</option>
                  </select>
                </div>

                {/* Expected Salary Minimum (Monthly INR) */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Expected Minimum Salary (₹ Monthly)
                  </label>
                  <input
                    type="number"
                    value={expectedSalaryMin || ""}
                    onChange={(e) => setExpectedSalaryMin(e.target.value ? Number(e.target.value) : null)}
                    placeholder="e.g. ₹15,000"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                {/* Expected Salary Maximum */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Expected Maximum Salary (₹ Monthly)
                  </label>
                  <input
                    type="number"
                    value={expectedSalaryMax || ""}
                    onChange={(e) => setExpectedSalaryMax(e.target.value ? Number(e.target.value) : null)}
                    placeholder="e.g. ₹25,000"
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                {/* Notice Period Days */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Notice Period / Availability (Days)
                  </label>
                  <select
                    value={noticePeriodDays}
                    onChange={(e) => setNoticePeriodDays(Number(e.target.value))}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value={0}>Immediate (Join Today)</option>
                    <option value={7}>Within 7 Days</option>
                    <option value={15}>15 Days Notice</option>
                    <option value={30}>30 Days Notice</option>
                    <option value={60}>60+ Days Notice</option>
                  </select>
                </div>

                {/* Shift Preference */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Shift Preference
                  </label>
                  <select
                    value={shiftPreference || ""}
                    onChange={(e) => setShiftPreference(e.target.value || null)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="any">Any Shift</option>
                    <option value="morning">Morning Shift Only</option>
                    <option value="evening">Evening Shift Only</option>
                    <option value="night">Night Shift Only</option>
                  </select>
                </div>

                {/* Remote / Relocation Toggles */}
                <div className="col-span-1 sm:col-span-2 grid grid-cols-2 gap-4 mt-2">
                  <label className="flex items-center gap-2.5 p-3.5 border border-gray-150 rounded-2xl cursor-pointer hover:bg-gray-50/50">
                    <input
                      type="checkbox"
                      checked={isOpenToRemote}
                      onChange={(e) => setIsOpenToRemote(e.target.checked)}
                      className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
                    />
                    <div>
                      <span className="block text-xs font-bold text-gray-800 leading-snug">Open to Work From Home</span>
                      <span className="block text-[10px] text-gray-400 font-semibold mt-0.5">Willing to take dynamic remote gigs</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3.5 border border-gray-150 rounded-2xl cursor-pointer hover:bg-gray-50/50">
                    <input
                      type="checkbox"
                      checked={isOpenToRelocation}
                      onChange={(e) => setIsOpenToRelocation(e.target.checked)}
                      className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
                    />
                    <div>
                      <span className="block text-xs font-bold text-gray-800 leading-snug">Open to Relocation</span>
                      <span className="block text-[10px] text-gray-400 font-semibold mt-0.5">Willing to travel/move to active jobs</span>
                    </div>
                  </label>
                </div>

              </div>
            </div>
          )}

          {/* Submit bar */}
          <div className="border-t border-gray-50 pt-6 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-6 rounded-2xl text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/10 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Profile Updates</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

      {/* Experience Tab */}
      {activeTab === "experience" && (
        <div className="bg-white border border-gray-200/50 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-base font-bold text-gray-900 font-display">
                Professional Work Experience
              </h3>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Add previous employers and job titles to verify experience levels.
              </p>
            </div>
            {!showExpForm && (
              <button
                onClick={() => setShowExpForm(true)}
                className="bg-brand-50 hover:bg-brand-100 border border-brand-200/40 text-brand-700 font-bold py-2 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Position</span>
              </button>
            )}
          </div>

          {/* Experience Add Form inline */}
          {showExpForm && (
            <form onSubmit={handleAddExperience} className="bg-gray-50/50 border border-gray-200/60 rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center pb-2 border-b border-gray-150/40 mb-2">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-widest">Add Professional History</span>
                <button 
                  type="button" 
                  onClick={() => setShowExpForm(false)}
                  className="text-xs text-gray-400 hover:text-red-500 font-bold"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Company / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    placeholder="e.g. Reliance Retail"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="e.g. Assistant Store Manager"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Hiring Location (City)</label>
                  <select
                    value={expCity || ""}
                    onChange={(e) => setExpCity(e.target.value ? Number(e.target.value) : null)}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="">Select location</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>{city.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Industry Sector</label>
                  <select
                    value={expIndustry || ""}
                    onChange={(e) => setExpIndustry(e.target.value ? Number(e.target.value) : null)}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                  >
                    <option value="">Select industry</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>{ind.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Start Date *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={expStartMonth}
                      onChange={(e) => setExpStartMonth(Number(e.target.value))}
                      className="block w-full px-2 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                    >
                      {months.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      required
                      value={expStartYear}
                      onChange={(e) => setExpStartYear(Number(e.target.value))}
                      className="block w-full px-2 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">End Date</label>
                  {expIsCurrent ? (
                    <span className="block py-2 text-xs font-bold text-brand-600">Currently Working Here</span>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={expEndMonth || ""}
                        onChange={(e) => setExpEndMonth(e.target.value ? Number(e.target.value) : null)}
                        className="block w-full px-2 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800 bg-white"
                      >
                        <option value="">Month</option>
                        {months.map((m) => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={expEndYear || ""}
                        onChange={(e) => setExpEndYear(e.target.value ? Number(e.target.value) : null)}
                        placeholder="Year"
                        className="block w-full px-2 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                      />
                    </div>
                  )}
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={expIsCurrent}
                      onChange={(e) => setExpIsCurrent(e.target.checked)}
                      className="rounded text-brand-600 focus:ring-brand-500"
                    />
                    <span className="text-xs font-bold text-gray-700">This is my current company</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Monthly Salary (INR)</label>
                  <input
                    type="number"
                    value={expSalary}
                    onChange={(e) => setExpSalary(e.target.value)}
                    placeholder="e.g. 18000"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Experience Certificate (PDF/Image)</label>
                  {expCertificateUrl ? (
                    <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-xs">
                      <span className="truncate text-emerald-800 font-bold max-w-[120px]">{expCertificateFilename}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setExpCertificateUrl("");
                          setExpCertificateFilename("");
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
                        disabled={uploadingExpIndex}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            setUploadingExpIndex(true);
                            const { getPresignedUploadUrl } = await import("@/lib/r2/upload");
                            const { uploadUrl, publicUrl } = await getPresignedUploadUrl(file.name, file.type, "certificates");
                            const uploadRes = await fetch(uploadUrl, {
                              method: "PUT",
                              headers: { "Content-Type": file.type },
                              body: file
                            });
                            if (!uploadRes.ok) throw new Error("Upload failed");
                            setExpCertificateUrl(publicUrl);
                            setExpCertificateFilename(file.name);
                            toast({ title: "Certificate Uploaded! 📄", description: file.name, variant: "success" });
                          } catch (err: any) {
                            toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
                          } finally {
                            setUploadingExpIndex(false);
                          }
                        }}
                        className="hidden"
                        id="exp-cert-file"
                      />
                      <label
                        htmlFor="exp-cert-file"
                        className="flex items-center justify-center gap-1.5 w-full px-3 py-2.5 bg-white border border-gray-200 hover:border-brand-300 rounded-xl text-xs text-gray-650 font-bold cursor-pointer transition-colors"
                      >
                        {uploadingExpIndex ? (
                          <div className="h-4 w-4 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Upload className="h-4 w-4 text-gray-400" />
                        )}
                        <span>Upload PDF or Image</span>
                      </label>
                    </div>
                  )}
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Job Description & Responsibilities</label>
                  <textarea
                    rows={2}
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Describe achievements, sales quotas achieved, tools used, or warehouse shifts operated."
                    className="block w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  ></textarea>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Save Experience</span>
                </button>
              </div>
            </form>
          )}

          {/* List existing work experience */}
          {experienceList.length > 0 ? (
            <div className="space-y-4">
              {experienceList.map((exp) => (
                <div key={exp.id} className="flex justify-between items-start border border-gray-100 p-4 rounded-2xl hover:border-gray-200 transition-all bg-gray-50/20">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-gray-800 font-display flex items-center gap-1.5">
                      <Building className="h-4 w-4 text-brand-600 shrink-0" />
                      <span>{exp.job_title}</span>
                    </h4>
                    <p className="text-xs text-gray-500 font-bold">{exp.company_name}</p>
                    <p className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        {months.find((m) => m.value === exp.start_month)?.label} {exp.start_year} &ndash;{" "}
                        {exp.is_current ? "Present" : `${months.find((m) => m.value === exp.end_month)?.label || ""} ${exp.end_year || ""}`}
                      </span>
                    </p>
                    {exp.description && (
                      <p className="text-xs text-gray-400 mt-2 font-normal leading-relaxed">{exp.description}</p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteExperience(exp.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                    title="Remove Work Experience"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-2xl">
              <span className="text-3xl block mb-2">💼</span>
              <h4 className="font-bold text-gray-800 text-xs">No Experience History</h4>
              <p className="text-[11px] text-gray-400 max-w-xs mx-auto leading-relaxed mt-1">
                Add details of your previous hiring roles. It helps match expected salary guidelines accurately!
              </p>
            </div>
          )}
        </div>
      )}

      {/* Education Tab */}
      {activeTab === "education" && (
        <div className="bg-white border border-gray-200/50 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-base font-bold text-gray-900 font-display">
                Academic Qualifications
              </h3>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Add schools, technical diplomas, degree centers, and ITI registries.
              </p>
            </div>
            {!showEduForm && (
              <button
                onClick={() => setShowEduForm(true)}
                className="bg-brand-50 hover:bg-brand-100 border border-brand-200/40 text-brand-700 font-bold py-2 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Education</span>
              </button>
            )}
          </div>

          {/* Education Add Form inline */}
          {showEduForm && (
            <form onSubmit={handleAddEducation} className="bg-gray-50/50 border border-gray-200/60 rounded-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center pb-2 border-b border-gray-150/40 mb-2">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-widest">Add Academic history</span>
                <button 
                  type="button" 
                  onClick={() => setShowEduForm(false)}
                  className="text-xs text-gray-400 hover:text-red-500 font-bold"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Institution / School Name *</label>
                  <input
                    type="text"
                    required
                    value={eduInstitution}
                    onChange={(e) => setEduInstitution(e.target.value)}
                    placeholder="e.g. Government ITI Pune, or Mumbai University"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Degree / Certification *</label>
                  <input
                    type="text"
                    required
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                    placeholder="e.g. ITI Fitter Mechanical, or B.Com Graduate"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Field of Study</label>
                  <input
                    type="text"
                    value={eduField}
                    onChange={(e) => setEduField(e.target.value)}
                    placeholder="e.g. Mechanical Engine Repair"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Marks Obtained (% / CGPA)</label>
                  <input
                    type="text"
                    value={eduPercentage}
                    onChange={(e) => setEduPercentage(e.target.value)}
                    placeholder="e.g. 82%, or 8.5 CGPA"
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Start Year</label>
                  <input
                    type="number"
                    value={eduStartYear}
                    onChange={(e) => setEduStartYear(Number(e.target.value))}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Completion Year</label>
                  <input
                    type="number"
                    value={eduEndYear}
                    onChange={(e) => setEduEndYear(Number(e.target.value))}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 text-xs font-semibold text-gray-800"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Save Record</span>
                </button>
              </div>
            </form>
          )}

          {/* List existing education records */}
          {educationList.length > 0 ? (
            <div className="space-y-4">
              {educationList.map((edu) => (
                <div key={edu.id} className="flex justify-between items-start border border-gray-100 p-4 rounded-2xl hover:border-gray-200 transition-all bg-gray-50/20">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-gray-800 font-display flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-brand-600 shrink-0" />
                      <span>{edu.degree} &bull; {edu.field_of_study}</span>
                    </h4>
                    <p className="text-xs text-gray-500 font-bold">{edu.institution}</p>
                    <p className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Batch {edu.start_year} &ndash; {edu.end_year}</span>
                      {edu.percentage_or_cgpa && (
                        <span>&bull; Score: {edu.percentage_or_cgpa}</span>
                      )}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteEducation(edu.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                    title="Remove Academic history"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-2xl">
              <span className="text-3xl block mb-2">🎓</span>
              <h4 className="font-bold text-gray-800 text-xs">No Education Registry Found</h4>
              <p className="text-[11px] text-gray-400 max-w-xs mx-auto leading-relaxed mt-1">
                Add schools, certificates, mechanical training, or college courses to stand out.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Skills Tab */}
      {activeTab === "skills" && (
        <div className="bg-white border border-gray-200/50 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 font-display">
              Professional Skills Selection
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 font-semibold">
              Select key strengths from below. Candidates matching required skills get highlighted in recruiter rosters!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {skills.map((skill) => {
              const isSelected = selectedSkills.includes(skill.id);
              return (
                <button
                  type="button"
                  key={skill.id}
                  onClick={() => handleToggleSkill(skill.id)}
                  className={`p-3.5 text-left border rounded-2xl flex items-center justify-between transition-all group cursor-pointer ${
                    isSelected
                      ? "border-brand-600 bg-brand-50/50 shadow-xs"
                      : "border-gray-200 hover:border-brand-200 hover:bg-gray-50/30"
                  }`}
                >
                  <div>
                    <span className="block text-xs font-bold text-gray-800 group-hover:text-brand-600 transition-colors leading-snug">{skill.name}</span>
                    <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">{skill.category}</span>
                  </div>
                  {isSelected && (
                    <CheckCircle className="h-4.5 w-4.5 text-brand-600 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-50 pt-6 flex justify-end">
            <button
              onClick={handleSaveSkills}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Save className="h-4.5 w-4.5" />
              <span>Save Professional Skills</span>
            </button>
          </div>
        </div>
      )}

      {/* Account Settings Tab */}
      {activeTab === "account" && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-in fade-in">
          <div>
            <h3 className="text-lg font-bold font-display text-red-700 flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5" /> Danger Zone
            </h3>
            <p className="text-xs text-red-900/80 mb-5 leading-relaxed max-w-2xl">
              Permanently delete your candidate account and all associated profile data, resumes, applications, and saved jobs. This action cannot be reversed.
            </p>
          </div>
          
          <button
            onClick={async () => {
              if (!confirm("CRITICAL WARNING: This will permanently delete your account and all applications. This cannot be undone. Are you absolutely sure?")) return;
              setDeleteLoading(true);
              try {
                await deleteAccount();
                window.location.href = "/";
              } catch (err: any) {
                toast({ title: "Deletion Failed", description: err.message, variant: "destructive" });
                setDeleteLoading(false);
              }
            }}
            disabled={deleteLoading}
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl text-sm flex items-center gap-2 shadow-sm disabled:opacity-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            {deleteLoading ? "Deleting..." : "Permanently Delete Account"}
          </button>
        </div>
      )}
    </div>
  );
}
