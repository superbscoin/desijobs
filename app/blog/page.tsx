"use client";
import React, { useState } from "react";
import { BookOpen, ShieldAlert, PhoneCall, FileSpreadsheet, ChevronRight, Clock, Calendar, ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Local blog data structure to avoid separate server loads and keep pages extremely fast
const ARTICLES = [
  {
    id: 1,
    slug: "identify-and-avoid-job-scams",
    title: "How to Identify & Avoid Job Offer Scams (Recruiter Safety)",
    description: "In India, millions of workers lose money to fake placement agencies asking for 'registration fees'. Read our checklist to protect yourself.",
    category: "Safety First",
    categoryColor: "bg-red-50 text-red-750 border-red-100",
    readTime: "4 mins read",
    date: "May 20, 2026",
    icon: ShieldAlert,
    content: `
### The Epidemic of Job Placement Scams in India
Every single day, thousands of young job seekers across India receive messages on WhatsApp or SMS promising high-paying work from home, telecalling, or government clerk jobs. Unfortunately, over 90% of these unchecked offers are sophisticated scams. 

The scammers operate by posing as verified HR managers of famous companies (like Tata, Amazon, or Jio). Once you express interest, they ask you to pay a nominal "registration fee", "training charge", or "laptop deposit". **Once the money is sent, they block your number instantly.**

---

### The Golden Rule: Genuine Jobs are ALWAYS ₹0
No genuine employer or brand in India will ever ask a job seeker to pay money for:
1. **Registration or form-filling charges**
2. **Laptop/WiFi security deposit**
3. **Compulsory medical test fees**
4. **Mock interview or training charges**

DesiJobs.in enforces a strict **₹0 free-forever policy**. Any employer attempting to charge seekers is permanently banned.

---

### 5 Red Flags: How to Spot a Scammer
* **Red Flag 1: The 'Direct Call' asks for GPay/Paytm**  
  If the recruiter calls you and says your profile is selected but you must pay ₹499 to activate your account or scheduling slot, hang up immediately!
* **Red Flag 2: WhatsApp-only chat with non-business accounts**  
  Scammers rarely talk on direct phone calls. They prefer WhatsApp texting using virtual or international numbers (+1, +44, +62).
* **Red Flag 3: Unbelievably high salaries**  
  If a listing offers ₹35,000 per month for simple 2-hour data entry work with zero experience, it is 100% fake. Salaries must match industry averages.
* **Red Flag 4: Requests for OTP or banking passwords**  
  No recruiter has any business asking for your bank credentials, credit card details, or Aadhaar/PAN OTP.
* **Red Flag 5: Lack of official company email**  
  Scammers use generic Gmail addresses (e.g. \`jiohrteam34@gmail.com\`). True companies use official web domains (\`careers@jio.com\`).

---

### What to do if you encounter a scam?
1. **Never send a single rupee.** Even if they say it is refundable.
2. **Report immediately.** Click the "Report Fraud" button on the DesiJobs listing page.
3. **Warn others.** Share the recruiter's phone number on community groups.
    `
  },
  {
    id: 2,
    slug: "telecaller-interview-tips",
    title: "Top 5 Telecaller Voice Process Interview Tips for Success",
    description: "Want to secure a BPO/Telecaller job in India's top customer processes? Master these five verbal and presentation hacks to ace your interview.",
    category: "Interview Prep",
    categoryColor: "bg-brand-50 text-brand-700 border-brand-100",
    readTime: "5 mins read",
    date: "May 18, 2026",
    icon: PhoneCall,
    content: `
### Landing a high-paying Telecalling & BPO Job
Customer support and outbound sales processes are the biggest employers of young talent in Indian cities. Whether you are applying in Delhi-NCR, Mumbai, Bangalore, or Pune, recruiters look for distinct verbal cues. Here is how you can stand out from hundreds of applicants.

---

### Tip 1: Master the "Self-Introduction" in 60 Seconds
The first question in 95% of telecalling interviews is: *"Tell me about yourself."*  
Prepare this simple, three-part verbal formula:
* **Who you are**: "My name is Amit. I am a graduate from Delhi University."
* **Your key strength**: "I have excellent conversation skills in Hindi and basic English, and I love resolving customer problems."
* **Why you want this job**: "I want to start my career with a reputable firm like yours where I can utilize my communications skills to hit sales goals."

---

### Tip 2: Show Perfect Listening Skills (The 'Echo' Method)
In customer service, listening is more important than talking. 
* Do not interrupt the interviewer when they are explaining the scenario.
* Nod and use verbal acknowledgements like "Yes, I understand," or "Right."
* Before replying, restate their point slightly to prove you listened: "So, if the customer is angry about a delayed delivery, here is how I will respond..."

---

### Tip 3: Keep Your Voice Tone Polite & High-Energy
In a voice process, your voice is your only tool. Interviewers check your "vocal tone" during mock calls.
* **Smile while you speak**: Sounding cheerful is instantly noticeable over the phone.
* **Speak slowly**: Avoid rushed, nervous sentences. Take deep breaths.
* **Avoid fillers**: Try to minimize words like "um", "uh", "like", or "matlab".

---

### Tip 4: Master the Standard Handling of Angry Customers
Most recruiters will test you with a role-play: *"Imagine I am an angry customer whose refund is delayed. Call me and resolve it."*  
Always follow this strict 3-Step script:
1. **Apologize sincerely**: "I am deeply sorry for the inconvenience, sir/ma'am. I completely understand your frustration."
2. **Take Ownership**: "Let me check your transaction history immediately. I will personally ensure this gets resolved today."
3. **Provide Clarity**: "Please give me 2 minutes while I check with our billing desk."

---

### Tip 5: Show comfortable familiarity with MS Excel & CRM
Even entry-level callers must log call statuses. Let the interviewer know that you are familiar with typing, logging data in MS Excel, or updating Google Sheets. Mentioning this increases your chances of selection by 50%!
    `
  },
  {
    id: 3,
    slug: "build-resume-on-mobile-phone",
    title: "Guide: Building a Professional Resume on Your Mobile Phone",
    description: "No laptop? No problem! Learn how to create, format, and save a premium PDF resume directly on your Android or iPhone for free.",
    category: "Career Hacks",
    categoryColor: "bg-blue-50 text-blue-700 border-blue-100",
    readTime: "3 mins read",
    date: "May 15, 2026",
    icon: FileSpreadsheet,
    content: `
### Why your Resume is your Ticket to a Job
A neat resume is the first thing a recruiter checks. A clean PDF resume makes you look 10 times more professional than simply sending your details in a WhatsApp text. If you don't own a computer or laptop, you can easily build an amazing resume on your mobile phone in 10 minutes.

---

### Step 1: Use Free Android/iOS Apps
Avoid paid templates. Use these high-performance, completely free tools on your phone:
* **Google Docs App**: Download the free app from PlayStore. Use the "Resume - Serif" or "Resume - Swiss" default template.
* **Canva App**: Search "Simple Resume template" in Canva. Choose a clean black-and-white layout. **Avoid templates with colorful backgrounds, stars, or ratings.**

---

### Step 2: Keep it Single-Page & Clean
Recruiters scan resumes in 6 seconds. Keep it to a single page:
* Use a readable standard font like **Arial**, **Inter**, or **Roboto**.
* Font size should be **10pt to 12pt** for body text, and **14pt** for section headings.
* Save and export ONLY as **PDF format** (never export as Word .docx or an image, which can format incorrectly on the recruiter's screen).

---

### Step 3: Use the Standard 5-Section Layout
Organize your mobile document into these simple blocks:
1. **Contact Info (Top)**: Full Name, Active Mobile/WhatsApp, Professional Email (e.g. \`amit.kumar@gmail.com\`), and current City. *Never write your full home address or parents' names.*
2. **Career Objective**: A short 2-line summary of your goals. (e.g., *"Hardworking 12th Pass candidate seeking a retail associate role to help customers and drive store sales."*)
3. **Education**: List highest degree/school, Board (CBSE/State), year of passing, and percentage.
4. **Experience (if any)**: List company name, job role, dates worked, and main duty.
5. **Key Skills**: List 4-6 specific skills (e.g., *Tally, MS Excel, Driving, Inbound Sales, Typing 35 WPM*).

---

### Step 4: Double Check Spells & Grammar
Before saving your PDF, review these checklist points:
* Ensure your phone number is correct (no typos!).
* Avoid writing "Curriculum Vitae" at the top. Just write your name in bold capital letters.
* Use a professional email id. (Avoid IDs like \`coolboyamit99@gmail.com\`.)
    `
  }
];

export default function BlogPage() {
  const [selectedArticle, setSelectedArticle] = useState<typeof ARTICLES[0] | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-surface font-sans">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        
        {selectedArticle ? (
          /* SINGLE ARTICLE READER VIEW */
          <div className="animate-in fade-in duration-200">
            <button
              onClick={() => setSelectedArticle(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors mb-6 group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Careers Blog</span>
            </button>

            <div className="bg-white border border-gray-150 rounded-3xl p-6 sm:p-8 md:p-10 shadow-xs">
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 border rounded-full uppercase tracking-wider mb-4 ${selectedArticle.categoryColor}`}>
                {selectedArticle.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-display leading-tight tracking-tight mb-4">
                {selectedArticle.title}
              </h1>

              <div className="flex items-center gap-4 text-xs font-bold text-gray-400 border-b border-gray-50 pb-6 mb-6 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {selectedArticle.date}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedArticle.readTime}
                </span>
                <span>•</span>
                <span className="text-brand-600">Verified by DesiJobs Safety Desk</span>
              </div>

              {/* Markdown content parser representation */}
              <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed space-y-4 font-semibold text-xs text-left">
                {selectedArticle.content.split("\n\n").map((para, idx) => {
                  const trimmed = para.trim();
                  if (trimmed.startsWith("###")) {
                    return (
                      <h3 key={idx} className="text-base font-bold font-display text-gray-900 pt-3 border-b border-gray-50 pb-1">
                        {trimmed.replace("###", "").trim()}
                      </h3>
                    );
                  }
                  if (trimmed.startsWith("* ")) {
                    return (
                      <ul key={idx} className="list-disc pl-5 space-y-1.5">
                        {trimmed.split("\n").map((li, lIdx) => (
                          <li key={lIdx} className="text-gray-650 font-medium">
                            {li.replace("*", "").trim()}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  if (trimmed.startsWith("1. ") || trimmed.startsWith("2. ") || trimmed.startsWith("3. ")) {
                    return (
                      <ol key={idx} className="list-decimal pl-5 space-y-1.5">
                        {trimmed.split("\n").map((li, lIdx) => (
                          <li key={lIdx} className="text-gray-650 font-medium">
                            {li.substring(2).trim()}
                          </li>
                        ))}
                      </ol>
                    );
                  }
                  if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
                    return (
                      <p key={idx} className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-900 font-bold">
                        {trimmed.replace(/\*\*/g, "")}
                      </p>
                    );
                  }
                  return (
                    <p key={idx} className="text-gray-600 font-medium leading-relaxed" dangerouslySetInnerHTML={{
                      __html: trimmed
                        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                        .replace(/\`(.*?)\`/g, "<code class='bg-gray-105 px-1.5 py-0.5 rounded text-[10px]'>$1</code>")
                    }} />
                  );
                })}
              </div>

              {/* Bottom guide callout */}
              <div className="border-t border-gray-100 pt-6 mt-8 text-center bg-gray-50/50 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 md:-mx-10 md:-mb-10 p-6 rounded-b-3xl">
                <span className="block font-bold text-gray-900 text-xs mb-1">Help us make India scam-free!</span>
                <p className="text-[10px] text-gray-500 font-medium max-w-sm mx-auto leading-relaxed mb-4">
                  Share this safety manual with your friends on WhatsApp to prevent them from getting scammed.
                </p>
                <button
                  onClick={() => alert("Safety manual link copied to clipboard! Share it on WhatsApp.")}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-5 rounded-xl text-[10px] uppercase tracking-wider transition-all"
                >
                  Share Safety Manual Link
                </button>
              </div>

            </div>
          </div>
        ) : (
          /* ARTICLES LIST VIEW */
          <div className="animate-in fade-in duration-200">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
                🎓 Career Advice &amp; Safety Blog
              </span>
              <h1 className="text-3xl font-extrabold text-gray-900 font-display tracking-tight">
                DesiJobs Safety &amp; Interview Hub
              </h1>
              <p className="mt-2 text-sm text-gray-500 font-medium leading-relaxed">
                Step-by-step career manuals, expert telecaller advice, resume templates, and strict anti-scam recruiter guidelines.
              </p>
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ARTICLES.map((article) => {
                const IconComponent = article.icon;
                return (
                  <div
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    className="bg-white border border-gray-150 hover:border-brand-200 rounded-3xl p-5 cursor-pointer shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 border rounded-full uppercase tracking-wider ${article.categoryColor}`}>
                          {article.category}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">{article.readTime}</span>
                      </div>

                      <div className="h-10 w-10 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mb-4">
                        <IconComponent className="h-5 w-5" />
                      </div>

                      <h3 className="font-bold text-gray-900 font-display text-sm leading-snug line-clamp-2 mb-2">
                        {article.title}
                      </h3>

                      <p className="text-[11px] text-gray-500 font-semibold leading-relaxed line-clamp-3 mb-4">
                        {article.description}
                      </p>
                    </div>

                    <div className="border-t border-gray-50 pt-3 mt-2 flex items-center justify-between text-brand-600 font-bold text-xs group">
                      <span>Read Manual</span>
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
