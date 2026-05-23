"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { Search, Briefcase, User as UserIcon, Menu, X, Zap, LogOut, ShieldAlert, Users } from "lucide-react";
import { useToast } from "@/components/ui/toaster";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(false);

  // Auth Status check
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (currentUser) {
        const { data } = await supabase
          .from("users")
          .select("user_type")
          .eq("id", currentUser.id)
          .single();
        setUserType(data?.user_type || null);

        // Update last_active timestamp
        try {
          await supabase
            .from("users")
            .update({ last_active: new Date().toISOString() })
            .eq("id", currentUser.id);
        } catch (e) {
          console.error("Error updating last_active:", e);
        }
      }
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        const { data } = await supabase
          .from("users")
          .select("user_type")
          .eq("id", session.user.id)
          .single();
        setUserType(data?.user_type || null);

        // Update last_active timestamp
        try {
          await supabase
            .from("users")
            .update({ last_active: new Date().toISOString() })
            .eq("id", session.user.id);
        } catch (e) {
          console.error("Error updating last_active on state change:", e);
        }
      } else {
        setUserType(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Scroll watcher
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Low Bandwidth logic
  useEffect(() => {
    const isLow = localStorage.getItem("lowBandwidth") === "true";
    setLowBandwidth(isLow);
    if (isLow) {
      document.documentElement.classList.add("low-bandwidth-mode");
    }
  }, []);

  const toggleLowBandwidth = () => {
    const nextVal = !lowBandwidth;
    setLowBandwidth(nextVal);
    localStorage.setItem("lowBandwidth", String(nextVal));
    if (nextVal) {
      document.documentElement.classList.add("low-bandwidth-mode");
      toast({
        title: "Low Bandwidth Mode Enabled",
        description: "Company logos and heavy animations have been disabled to load instantly.",
        variant: "success",
      });
    } else {
      document.documentElement.classList.remove("low-bandwidth-mode");
      toast({
        title: "Standard Mode Enabled",
        description: "Visual features and custom logos are now active.",
        variant: "success",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged Out Successfully",
      description: "You have been securely signed out of your account.",
      variant: "success",
    });
    router.push("/");
    router.refresh();
  };

  const dashboardLink = userType === "admin" 
    ? "/admin/dashboard" 
    : userType === "employer" 
    ? "/employer/dashboard" 
    : "/seeker/dashboard";

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white transition-all duration-200 ${
          isScrolled ? "border-b border-gray-100 shadow-sm py-3" : "py-4"
        }`}
      >
        <div className="container mx-auto px-4 max-w-7xl flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="h-9 w-9 bg-brand-600 rounded-xl flex items-center justify-center text-white font-bold font-display shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              DJ
            </span>
            <span className="text-xl font-bold font-display tracking-tight text-gray-900 group-hover:text-brand-600 transition-colors">
              DesiJobs<span className="text-brand-600">.in</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {!user && (
              <>
                <Link
                  href="/jobs"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/jobs") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Find Jobs
                </Link>
                <Link
                  href="/companies"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/companies") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Companies
                </Link>
              </>
            )}

            {user && userType === "seeker" && (
              <>
                <Link
                  href="/jobs"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname === "/jobs" ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Find Jobs
                </Link>
                <Link
                  href="/seeker/saved-jobs"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/seeker/saved-jobs") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Saved Jobs
                </Link>
                <Link
                  href="/seeker/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname === "/seeker/dashboard" ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Applied Jobs
                </Link>
                <Link
                  href="/seeker/profile"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/seeker/profile") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Seeker Profile
                </Link>
              </>
            )}

            {user && userType === "employer" && (
              <>
                <Link
                  href="/post-job"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/post-job") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Post a Job
                </Link>
                <Link
                  href="/employer/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname === "/employer/dashboard" ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  My Posted Jobs
                </Link>
                <Link
                  href="/employer/settings"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/employer/settings") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Company Profile
                </Link>
                <Link
                  href="/employer/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/employer/applicants") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Applicants
                </Link>
              </>
            )}

            {user && userType === "admin" && (
              <>
                <Link
                  href="/admin/dashboard"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/admin/dashboard") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Admin Dashboard
                </Link>
                <Link
                  href="/jobs"
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    pathname.startsWith("/jobs") ? "text-brand-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  All Jobs
                </Link>
              </>
            )}
          </nav>

          {/* Actions Menu */}
          <div className="hidden md:flex items-center gap-4">
            {/* Low Bandwidth Toggle */}
            <button
              onClick={toggleLowBandwidth}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                lowBandwidth
                  ? "bg-brand-50 border-brand-200 text-brand-700"
                  : "bg-gray-50 border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-600"
              }`}
              title="Toggle Low Bandwidth Mode for weak connections"
            >
              <Zap className={`h-3 w-3 ${lowBandwidth ? "fill-brand-600 text-brand-600" : ""}`} />
              {lowBandwidth ? "Lite Active" : "Go Lite"}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href={dashboardLink}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-gray-50 rounded-xl transition-all"
                >
                  {userType === "admin" ? (
                    <ShieldAlert className="h-4 w-4 text-brand-600" />
                  ) : (
                    <UserIcon className="h-4 w-4 text-brand-500" />
                  )}
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-brand-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-600/15 transition-all"
                >
                  Post Free Ad
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Buttons */}
          <div className="flex items-center gap-3 md:hidden">
            {/* Low Bandwidth Mini Toggle */}
            <button
              onClick={toggleLowBandwidth}
              className={`p-2 rounded-xl border transition-all ${
                lowBandwidth
                  ? "bg-brand-50 border-brand-200 text-brand-600"
                  : "bg-gray-50 border-gray-100 text-gray-500"
              }`}
              title="Low Bandwidth Mode"
            >
              <Zap className={`h-4 w-4 ${lowBandwidth ? "fill-brand-600 text-brand-600" : ""}`} />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl border border-gray-100 text-gray-600 hover:bg-gray-50 transition-all"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-xs md:hidden animate-in fade-in" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="absolute top-[60px] left-0 right-0 bg-white border-b border-gray-100 shadow-xl p-6 flex flex-col gap-4 animate-in slide-in-from-top"
            onClick={(e) => e.stopPropagation()}
          >
            {!user && (
              <>
                <Link
                  href="/jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  Find Jobs
                </Link>
                <Link
                  href="/companies"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Search className="h-5 w-5 text-gray-400" />
                  Companies
                </Link>
              </>
            )}

            {user && userType === "seeker" && (
              <>
                <Link
                  href="/jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  Find Jobs
                </Link>
                <Link
                  href="/seeker/saved-jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Zap className="h-5 w-5 text-gray-400" />
                  Saved Jobs
                </Link>
                <Link
                  href="/seeker/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  Applied Jobs
                </Link>
                <Link
                  href="/seeker/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <UserIcon className="h-5 w-5 text-gray-400" />
                  Seeker Profile
                </Link>
              </>
            )}

            {user && userType === "employer" && (
              <>
                <Link
                  href="/post-job"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Zap className="h-5 w-5 text-gray-400" />
                  Post a Job
                </Link>
                <Link
                  href="/employer/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  My Posted Jobs
                </Link>
                <Link
                  href="/employer/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <UserIcon className="h-5 w-5 text-gray-400" />
                  Company Profile
                </Link>
                <Link
                  href="/employer/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Users className="h-5 w-5 text-gray-400" />
                  Applicants
                </Link>
              </>
            )}

            {user && userType === "admin" && (
              <>
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  Admin Dashboard
                </Link>
                <Link
                  href="/jobs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 py-2 text-base font-medium text-gray-900 border-b border-gray-50 hover:text-brand-600"
                >
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  All Jobs
                </Link>
              </>
            )}

            {user ? (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href={dashboardLink}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 text-gray-800 font-semibold py-2.5 rounded-xl text-sm"
                >
                  <UserIcon className="h-4 w-4" />
                  My Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center justify-center gap-2 bg-red-50 border border-red-100 text-red-600 font-semibold py-2.5 rounded-xl text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center border border-gray-200 text-gray-800 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center bg-brand-600 text-white py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-brand-500/10"
                >
                  Register (Post Free Ad)
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
