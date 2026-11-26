"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Lock, Mail, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { switchDemoUser, allUsers } = useAuth();
  const [email, setEmail] = useState("solomon@socialsphere.ai");
  const [password, setPassword] = useState("Solomon123!");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/feed");
  };

  const handleQuickDemo = (username: string) => {
    switchDemoUser(username);
    router.push("/feed");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-dark-950">
      <div className="w-full max-w-md p-8 rounded-3xl glass-panel shadow-2xl relative">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sphere-600 to-emerald-400 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-sphere-500/25">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black">Welcome Back</h2>
          <p className="text-xs text-slate-500 mt-1">Sign in to your SocialSphere AI account</p>
        </div>

        {/* Quick Demo Switcher */}
        <div className="mb-6 p-3 rounded-2xl bg-sphere-500/10 border border-sphere-500/20">
          <p className="text-[11px] font-bold text-sphere-400 mb-2 uppercase tracking-wider text-center">
            ⚡ Quick 1-Click Demo Login
          </p>
          <div className="grid grid-cols-3 gap-2">
            {allUsers.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleQuickDemo(u.username)}
                className="flex flex-col items-center p-2 rounded-xl bg-white/70 dark:bg-dark-900/80 hover:ring-2 hover:ring-sphere-500 transition-all text-center"
              >
                <img src={u.profile_picture} alt={u.username} className="w-8 h-8 rounded-full object-cover mb-1" />
                <span className="text-[10px] font-bold truncate max-w-full">{u.first_name}</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all"
          >
            Sign In to Feed
          </button>
        </form>

        <p className="text-xs text-center text-slate-500 mt-6">
          Don't have an account?{" "}
          <Link href="/auth/register" className="font-bold text-sphere-500 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
