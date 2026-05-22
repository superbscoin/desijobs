"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
      <div className="bg-white border border-gray-200/50 rounded-3xl p-8 max-w-md w-full text-center shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-red-500"></div>
        <div className="h-16 w-16 bg-red-50 text-red-500 rounded-2xl flex flex-shrink-0 items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-8 w-8" />
        </div>
        
        <h2 className="text-2xl font-extrabold font-display text-gray-900 mb-2">Something went wrong</h2>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">
          We encountered an unexpected error while loading this page. Our team has been notified.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-5 rounded-xl text-sm flex items-center justify-center transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
