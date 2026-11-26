"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ShieldAlert, Users, FileText, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export default function AdminPage() {
  const [flaggedPosts, setFlaggedPosts] = useState([
    {
      id: 1,
      author: "@spammer_bot",
      content: "Win free crypto tokens immediately click this suspicious link!",
      flagReason: "Automated spam / Phishing attempt",
      confidence: "99.4%",
      status: "pending",
    },
    {
      id: 2,
      author: "@anonymous_user",
      content: "Unsolicited promotional blasts repeatedly in comments section.",
      flagReason: "Repetitive bulk spam",
      confidence: "94.8%",
      status: "pending",
    },
  ]);

  const handleAction = (id: number, action: "approve" | "remove") => {
    setFlaggedPosts((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: action === "approve" ? "approved" : "removed" } : f))
    );
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
            <span>Admin & Moderation Console</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Platform analytics, active users, and AI content moderation queue</p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Active Users</p>
            <p className="text-2xl font-black text-sphere-500 mt-1">24,850</p>
          </div>
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Total Posts</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">182,400</p>
          </div>
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Flagged by AI</p>
            <p className="text-2xl font-black text-rose-400 mt-1">12</p>
          </div>
        </div>

        {/* Flagged Content Queue */}
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
            AI Moderation Queue (Human-In-The-Loop)
          </h3>
          <div className="space-y-3">
            {flaggedPosts.map((flag) => (
              <div key={flag.id} className="p-4 rounded-2xl glass-panel border border-rose-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{flag.author}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Confidence {flag.confidence}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 p-2 rounded-xl">
                  "{flag.content}"
                </p>

                <p className="text-[11px] text-rose-400 font-medium">Reason: {flag.flagReason}</p>

                {flag.status === "pending" ? (
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => handleAction(flag.id, "approve")}
                      className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-emerald-500/20 hover:text-emerald-400 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleAction(flag.id, "remove")}
                      className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-500 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Remove Post</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-right">
                    <span className="text-xs font-bold capitalize text-emerald-400">
                      Status: {flag.status}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
