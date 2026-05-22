"use client";

import React, { useEffect, useState } from "react";
import { X, Download } from "lucide-react";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if the user has previously dismissed the prompt
    const hasDismissed = localStorage.getItem("pwa_install_dismissed");
    
    const handler = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      
      if (!hasDismissed) {
        setDeferredPrompt(e);
        setShowPrompt(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      console.log("User accepted the A2HS prompt");
    } else {
      console.log("User dismissed the A2HS prompt");
    }
    
    // Clear the deferredPrompt and hide our custom UI
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa_install_dismissed", "true");
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-[80px] sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 bg-white border border-brand-200 shadow-xl rounded-2xl p-4 z-[100] animate-in slide-in-from-bottom-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-brand-600 rounded-xl flex flex-shrink-0 items-center justify-center text-white font-bold shadow-sm">
            DJ
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-gray-900 font-display">Install DesiJobs App</h4>
            <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
              Get instant job alerts and faster access. Uses 0 MB storage!
            </p>
          </div>
        </div>
        <button 
          onClick={handleDismiss}
          className="text-gray-400 hover:text-gray-600 p-1"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      
      <button 
        onClick={handleInstallClick}
        className="w-full mt-4 bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
      >
        <Download className="h-4 w-4" />
        Add to Home Screen
      </button>
    </div>
  );
}
