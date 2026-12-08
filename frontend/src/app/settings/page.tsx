"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Moon, Sun, Check, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function SettingsPage() {
  const { currentUser, isDarkMode, toggleTheme, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [firstName, setFirstName] = useState(currentUser.first_name);
  const [lastName, setLastName] = useState(currentUser.last_name);
  const [bio, setBio] = useState(currentUser.bio);
  const [isPrivate, setIsPrivate] = useState(currentUser.is_private);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFirstName(currentUser.first_name);
    setLastName(currentUser.last_name);
    setBio(currentUser.bio);
    setIsPrivate(currentUser.is_private);
  }, [currentUser]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio.trim(),
        is_private: isPrivate,
      });
      setSaved(true);
      showToast("Account settings saved!", "success");
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-black">Account &amp; Privacy Settings</h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage profile details, visibility, security, and interface theme
          </p>
        </div>

        <div className="p-5 rounded-3xl glass-panel space-y-5">
          {/* Profile Quick Edit */}
          <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-white/5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
              />
            </div>
          </div>

          {/* Theme setting */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/5">
            <div>
              <p className="text-xs font-bold">Appearance Theme</p>
              <p className="text-[11px] text-slate-500">
                Toggle between Dark Obsidian and Light Mode
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:ring-2 hover:ring-sphere-500 transition-all text-xs font-bold flex items-center gap-2"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-800" />
              )}
              <span>{isDarkMode ? "Light" : "Dark"}</span>
            </button>
          </div>

          {/* Privacy setting */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/5">
            <div>
              <p className="text-xs font-bold">Private Account</p>
              <p className="text-[11px] text-slate-500">
                Only approved followers can view your feed and reels
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
            />
          </div>

          {/* Email alerts */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold">Real-Time Notifications</p>
              <p className="text-[11px] text-slate-500">
                Receive alerts when someone mentions or messages you
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : null}
            <span>{saved ? "Settings Saved!" : "Save Changes"}</span>
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
