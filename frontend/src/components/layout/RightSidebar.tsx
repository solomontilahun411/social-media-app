"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, TrendingUp, Users, CheckCircle2, ArrowRight, Github, ExternalLink } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export const RightSidebar: React.FC = () => {
  const { allUsers, currentUser, toggleFollow } = useAuth();
  const { showToast } = useToast();
  const suggestions = allUsers.filter((u) => u.username !== currentUser.username).slice(0, 3);

  const trendingTopics = [
    { tag: "#ArtificialIntelligence", count: "142.5K posts" },
    { tag: "#NextJS14", count: "89.2K posts" },
    { tag: "#DjangoREST", count: "45.1K posts" },
    { tag: "#BuildInPublic", count: "38.6K posts" },
  ];

  const handleFollowClick = async (username: string) => {
    const nowFollowing = await toggleFollow(username);
    showToast(
      nowFollowing ? `Following @${username}` : `Unfollowed @${username}`,
      "info"
    );
  };

  return (
    <aside className="w-80 h-screen sticky top-0 hidden lg:flex flex-col gap-4 p-4 border-l border-slate-200 dark:border-white/5 bg-white/70 dark:bg-dark-950/80 backdrop-blur-xl overflow-y-auto">
      {/* AI Assistant Spotlight Widget */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-sphere-950/90 to-dark-900 border border-sphere-500/30 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl -z-10" />
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 rounded-lg bg-sphere-500/20 text-emerald-400">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
          </div>
          <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase">
            Sphere AI Copilot
          </span>
        </div>
        <h3 className="text-sm font-extrabold mb-1">Stuck on what to post?</h3>
        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          Let our native multimodal AI craft engaging tech posts, hashtags, and thread summaries.
        </p>
        <Link
          href="/ai-assistant"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-sphere-600 hover:bg-sphere-500 px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>Open AI Studio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Suggested People to Follow */}
      <div className="p-4 rounded-2xl glass-panel space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
            <Users className="w-4 h-4 text-sphere-500" />
            <span>Who to Follow</span>
          </div>
          <Link href="/explore" className="text-[11px] font-semibold text-sphere-500 hover:underline">
            View All
          </Link>
        </div>

        <div className="space-y-3">
          {suggestions.map((user) => (
            <div key={user.id} className="flex items-center justify-between gap-2">
              <Link href={`/profile/${user.username}`} className="flex items-center gap-2.5 min-w-0">
                <img
                  src={user.profile_picture}
                  alt={user.username}
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold truncate text-slate-900 dark:text-white">
                      {user.first_name}
                    </p>
                    {user.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">@{user.username}</p>
                </div>
              </Link>
              <button
                onClick={() => handleFollowClick(user.username)}
                className={`text-xs font-bold px-3 py-1 rounded-full transition-all active:scale-95 ${
                  user.is_following
                    ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                    : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                }`}
              >
                {user.is_following ? "Following" : "Follow"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Topics */}
      <div className="p-4 rounded-2xl glass-panel space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
          <TrendingUp className="w-4 h-4 text-emerald-500" />
          <span>Trending in Tech</span>
        </div>

        <div className="space-y-2.5">
          {trendingTopics.map((topic, i) => (
            <Link
              key={i}
              href={`/hashtag/${topic.tag.replace("#", "")}`}
              className="block p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{topic.tag}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{topic.count}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer Attribution Card */}
      <div className="p-3 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 border-t border-slate-200 dark:border-white/5">
        <p className="font-semibold text-slate-700 dark:text-slate-300">
          SocialSphere AI © 2026 &bull; Developed by{" "}
          <a
            href="https://solomon-portifolio.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="text-emerald-400 font-bold hover:underline"
          >
            Solomon Tilahun
          </a>
        </p>
        <div className="flex items-center gap-3 pt-1 text-[10px]">
          <a
            href="https://github.com/solomontilahun411"
            target="_blank"
            rel="noreferrer"
            className="hover:text-sphere-400 flex items-center gap-1"
          >
            <Github className="w-3 h-3" />
            <span>GitHub</span>
          </a>
          <span>&bull;</span>
          <a
            href="https://solomon-portifolio.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="hover:text-emerald-400 flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Portfolio</span>
          </a>
        </div>
      </div>
    </aside>
  );
};
