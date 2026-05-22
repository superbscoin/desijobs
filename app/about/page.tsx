import { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FoundersNote from "@/components/layout/FoundersNote";
import TrustBadges from "@/components/layout/TrustBadges";

export const metadata: Metadata = {
  title: "About Us | DesiJobs.in",
  description: "Learn why DesiJobs.in was built to provide a 100% free, scam-free job portal for India's workforce.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface font-sans">
        {/* Header */}
        <section className="bg-brand-600 text-white py-16 md:py-24 text-center px-4">
          <div className="container mx-auto max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-black font-display mb-4">
              Building for the Backbone of India
            </h1>
            <p className="text-brand-100 text-lg md:text-xl font-medium">
              We believe finding a job should never cost you money.
            </p>
          </div>
        </section>

        <TrustBadges />

        {/* Founder's Note Component */}
        <FoundersNote />

        {/* Call to action */}
        <section className="py-16 bg-gray-50 text-center px-4 border-t border-gray-200">
          <div className="container mx-auto max-w-2xl space-y-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 font-display">
              Join the Mission
            </h2>
            <p className="text-gray-600">
              DesiJobs runs on community support. If you want to help keep the platform scam-free and assist people in finding jobs, join us as a City Moderator.
            </p>
            <a href="/volunteer" className="inline-block bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-md">
              Volunteer with Us
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
