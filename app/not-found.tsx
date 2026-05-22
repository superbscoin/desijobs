import Link from "next/link";
import { Search, Home } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <div className="min-h-[70vh] bg-surface flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-lg mx-auto">
          <div className="text-9xl font-black text-gray-200 font-display mb-4 tracking-tighter">404</div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display text-gray-900 mb-4 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            The page or job listing you are looking for has been removed, expired, or never existed. 
            Don't worry, there are thousands of other verified jobs available!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/jobs"
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-md"
            >
              <Search className="h-4 w-4" />
              Search Jobs
            </Link>
            <Link
              href="/"
              className="bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 px-6 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="h-4 w-4" />
              Return Home
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
