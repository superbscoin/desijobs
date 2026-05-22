"use client";

import React, { useState } from "react";
import { useToast } from "@/components/ui/toaster";
import { updateCompanyProfile } from "@/lib/actions/company";
import { deleteAccount } from "@/lib/actions/account";
import { Save, AlertTriangle, Trash2 } from "lucide-react";

export default function EmployerSettingsForm({ initialData }: { initialData: any }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    company_name: initialData.company_name || "",
    description: initialData.description || "",
    website: initialData.website || "",
    gstin: initialData.gstin || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateCompanyProfile(formData);
      toast({
        title: "Settings Saved",
        description: "Your company profile has been updated.",
        variant: "success",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("CRITICAL WARNING: This will permanently delete your account, all your posted jobs, and all candidate applications. This cannot be undone. Are you absolutely sure?")) return;
    
    setDeleteLoading(true);
    try {
      await deleteAccount();
      // Redirect handled by server action or layout refresh
      window.location.href = "/";
    } catch (err: any) {
      toast({
        title: "Deletion Failed",
        description: err.message,
        variant: "destructive",
      });
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-white border border-gray-200/50 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-lg font-bold font-display text-gray-900 border-b border-gray-100 pb-3">Company Details</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Company Name</label>
            <input 
              required
              name="company_name"
              value={formData.company_name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none" 
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Company Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none" 
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Website URL</label>
              <input 
                name="website"
                type="url"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://"
                className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">GSTIN (For Verification)</label>
              <input 
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none uppercase" 
              />
            </div>
          </div>
        </div>

        <button 
          disabled={loading}
          type="submit"
          className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4" />
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {/* Danger Zone */}
      <div className="bg-red-50 border border-red-200 rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-bold font-display text-red-700 flex items-center gap-2 mb-2">
          <AlertTriangle className="h-5 w-5" /> Danger Zone
        </h3>
        <p className="text-xs text-red-900/80 mb-5 leading-relaxed">
          Permanently delete your account and all associated jobs, applications, and data. This action cannot be reversed.
        </p>
        <button
          onClick={handleDelete}
          disabled={deleteLoading}
          type="button"
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-5 rounded-xl text-sm flex items-center gap-2 shadow-sm disabled:opacity-50 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          {deleteLoading ? "Deleting..." : "Delete Account"}
        </button>
      </div>
    </div>
  );
}
