"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toaster";
import { ShieldCheck, Users, Search, CheckCircle2, Loader2 } from "lucide-react";

export default function VolunteerPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      full_name: formData.get("fullName") as string,
      city: formData.get("city") as string,
      whatsapp: formData.get("whatsapp") as string,
      current_occupation: formData.get("occupation") as string,
      motivation: formData.get("motivation") as string,
      availability_hrs_per_week: parseInt(formData.get("hours") as string, 10),
    };

    try {
      // Get current user if logged in
      const { data: { session } } = await supabase.auth.getSession();
      
      const payload = {
        ...data,
        user_id: session?.user?.id || null,
      };

      const { error } = await supabase
        .from("volunteer_applications")
        .insert(payload);

      if (error) throw error;

      setSuccess(true);
      toast({
        title: "Application Submitted! 🎉",
        description: "Thank you for volunteering. We will contact you on WhatsApp shortly.",
        variant: "default",
      });
    } catch (err: any) {
      toast({
        title: "Something went wrong",
        description: err.message || "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface font-sans">
        
        {/* Header */}
        <section className="bg-brand-600 text-white pt-16 pb-24 px-4 text-center">
          <div className="container mx-auto max-w-3xl">
            <h1 className="text-3xl md:text-5xl font-black font-display mb-6 tracking-tight">
              Help Us Keep DesiJobs Honest
            </h1>
            <p className="text-brand-100 text-lg md:text-xl font-medium leading-relaxed max-w-2xl mx-auto">
              We're a small team with a big mission. We need City Moderators across India — volunteers who spend 30–60 minutes a week keeping their city's job board scam-free.
            </p>
          </div>
        </section>

        {/* Info & Form Section */}
        <section className="py-12 px-4 -mt-16">
          <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              
              {/* Left Col: Info */}
              <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 font-display mb-4">What you do:</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3 text-gray-700">
                      <ShieldCheck className="h-6 w-6 text-brand-600 flex-shrink-0" />
                      <span><strong>Review flagged listings:</strong> Check reported jobs in your city to ensure they aren't scams.</span>
                    </li>
                    <li className="flex items-start gap-3 text-gray-700">
                      <Search className="h-6 w-6 text-brand-600 flex-shrink-0" />
                      <span><strong>Verify employers:</strong> Help verify new company registrations by checking GST details or maps.</span>
                    </li>
                    <li className="flex items-start gap-3 text-gray-700">
                      <Users className="h-6 w-6 text-brand-600 flex-shrink-0" />
                      <span><strong>Guide job seekers:</strong> Answer common questions in your city's upcoming community forum.</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900 font-display mb-4">What you get:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-gray-700">
                      <CheckCircle2 className="h-5 w-5 text-green-500" /> Official "City Mod" Profile Badge
                    </li>
                    <li className="flex items-center gap-2 text-gray-700">
                      <CheckCircle2 className="h-5 w-5 text-green-500" /> Early access to new features
                    </li>
                    <li className="flex items-center gap-2 text-gray-700">
                      <CheckCircle2 className="h-5 w-5 text-green-500" /> The satisfaction of protecting job seekers
                    </li>
                  </ul>
                </div>
              </div>

              {/* Right Col: Form */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 h-32 w-32 bg-brand-50 rounded-full blur-2xl -mr-10 -mt-10"></div>
                
                <h3 className="text-2xl font-black text-gray-900 font-display mb-6 relative z-10">
                  Volunteer Application
                </h3>

                {success ? (
                  <div className="bg-green-50 border border-green-200 p-6 rounded-2xl text-center space-y-4 relative z-10">
                    <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-lg text-green-900">Application Received!</h4>
                    <p className="text-sm text-green-700">
                      Thank you! Our admin team will review your application and message you on WhatsApp within 48 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                      <input required type="text" name="fullName" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all" placeholder="Enter your full name" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                        <input required type="text" name="city" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all" placeholder="E.g. Pune" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">WhatsApp No.</label>
                        <input required type="tel" name="whatsapp" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all" placeholder="10-digit number" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Current Occupation</label>
                      <input required type="text" name="occupation" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all" placeholder="E.g. Student, HR Exec, Delivery Partner" />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Why do you want to volunteer?</label>
                      <textarea required name="motivation" rows={3} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all resize-none" placeholder="Briefly tell us why you care about this mission..."></textarea>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Hours available per week</label>
                      <select name="hours" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none transition-all bg-white">
                        <option value="1">1-2 hours</option>
                        <option value="3">3-5 hours</option>
                        <option value="5">5+ hours</option>
                      </select>
                    </div>

                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center disabled:opacity-70"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Application"}
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
