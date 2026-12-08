"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ShieldAlert, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  fetchAdminStatsApi,
  fetchContentFlagsApi,
  reviewContentFlagApi,
} from "@/lib/api";
import { AdminStats, ContentFlag } from "@/types";

const fallbackFlags: ContentFlag[] = [
  {
    id: 1,
    post: null,
    post_author: "spammer_bot",
    post_content: "Win free crypto tokens immediately click this suspicious link!",
    reason: "Automated spam / Phishing attempt",
    confidence_score: 0.994,
    flagged_by_ai: true,
    status: "pending",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    post: null,
    post_author: "anonymous_user",
    post_content: "Unsolicited promotional blasts repeatedly in comments section.",
    reason: "Repetitive bulk spam",
    confidence_score: 0.948,
    flagged_by_ai: true,
    status: "pending",
    created_at: new Date().toISOString(),
  },
];

export default function AdminPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [flaggedPosts, setFlaggedPosts] = useState<ContentFlag[]>(fallbackFlags);

  useEffect(() => {
    let active = true;
    fetchAdminStatsApi().then((s) => {
      if (active && s) setStats(s);
    });
    fetchContentFlagsApi().then((flags) => {
      if (active && flags && flags.length > 0) setFlaggedPosts(flags);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAction = async (id: number, action: "approve" | "remove") => {
    const decision = action === "approve" ? "approved" : "removed";
    setFlaggedPosts((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: decision } : f))
    );
    if (isAuthenticated) {
      await reviewContentFlagApi(id, decision);
    }
    showToast(
      decision === "approved" ? "Content approved as safe" : "Flagged content removed",
      decision === "approved" ? "success" : "info"
    );
  };

  const pendingCount = flaggedPosts.filter((f) => f.status === "pending").length;

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
            <span>Admin &amp; Moderation Console</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Platform analytics, active users, and AI content moderation queue
          </p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Registered Users</p>
            <p className="text-2xl font-black text-sphere-500 mt-1">
              {stats ? stats.users_count.toLocaleString() : "24,850"}
            </p>
          </div>
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Total Posts</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              {stats ? stats.posts_count.toLocaleString() : "182,400"}
            </p>
          </div>
          <div className="p-4 rounded-2xl glass-panel">
            <p className="text-[11px] font-bold text-slate-500">Pending AI Flags</p>
            <p className="text-2xl font-black text-rose-400 mt-1">{pendingCount}</p>
          </div>
        </div>

        {/* Flagged Content Queue */}
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
            AI Moderation Queue (Human-In-The-Loop)
          </h3>
          <div className="space-y-3">
            {flaggedPosts.map((flag) => (
              <div
                key={flag.id}
                className="p-4 rounded-2xl glass-panel border border-rose-500/20 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    @{flag.post_author || "flagged_user"}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Confidence {(flag.confidence_score * 100).toFixed(1)}%
                  </span>
                </div>

                {flag.post_content && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/5 p-2 rounded-xl">
                    &ldquo;{flag.post_content}&rdquo;
                  </p>
                )}

                <p className="text-[11px] text-rose-400 font-medium">
                  Reason: {flag.reason}
                </p>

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
