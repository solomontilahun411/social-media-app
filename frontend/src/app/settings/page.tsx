"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Shield, Bell, Lock, Moon, Sun, Check, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const { currentUser, isDarkMode, toggleTheme } = useAuth();
  const [isPrivate, setIsPrivate] = useState(currentUser.is_private);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-black">Account & Privacy Settings</h2>
          <p className="text-xs text-slate-500 mt-1">Manage profile visibility, security, and interface theme</p>
        </div>

        <div className="p-5 rounded-3xl glass-panel space-y-5">
          {/* Theme setting */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/5">
            <div>
              <p className="text-xs font-bold">Appearance Theme</p>
              <p className="text-[11px] text-slate-500">Toggle between Dark Obsidian and Light Mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:ring-2 hover:ring-sphere-500 transition-all text-xs font-bold flex items-center gap-2"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-800" />}
              <span>{isDarkMode ? "Light" : "Dark"}</span>
            </button>
          </div>

          {/* Privacy setting */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/5">
            <div>
              <p className="text-xs font-bold">Private Account</p>
              <p className="text-[11px] text-slate-500">Only approved followers can view your feed and reels</p>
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
              <p className="text-xs font-bold">Real-Time Email Notifications</p>
              <p className="text-[11px] text-slate-500">Receive alerts when someone mentions or messages you</p>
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
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            {saved ? <Check className="w-4 h-4" /> : null}
            <span>{saved ? "Settings Saved!" : "Save Changes"}</span>
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
