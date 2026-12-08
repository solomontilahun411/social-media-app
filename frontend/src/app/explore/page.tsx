"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Search, TrendingUp, Users, CheckCircle2 } from "lucide-react";
import { PostCard } from "@/components/feed/PostCard";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { fetchHashtagsApi } from "@/lib/api";
import Link from "next/link";

const fallbackHashtags = [
  { tag: "ArtificialIntelligence", count: "142K posts" },
  { tag: "FullStackDevelopment", count: "98K posts" },
  { tag: "NextJS14", count: "76K posts" },
  { tag: "DjangoREST", count: "54K posts" },
  { tag: "CloudArchitecture", count: "48K posts" },
  { tag: "MachineLearning", count: "112K posts" },
];

export default function ExplorePage() {
  const { allUsers, currentUser, toggleFollow } = useAuth();
  const { posts } = useAppData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "posts" | "people" | "hashtags">("all");
  const [hashtags, setHashtags] = useState<{ tag: string; count: string }[]>(fallbackHashtags);

  useEffect(() => {
    let active = true;
    fetchHashtagsApi().then((items) => {
      if (active && items && items.length > 0) {
        setHashtags(
          items.map((h) => ({
            tag: h.tag,
            count: `${h.posts_count} ${h.posts_count === 1 ? "post" : "posts"}`,
          }))
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const q = searchTerm.toLowerCase();
  const filteredPosts = posts.filter(
    (p) =>
      p.content.toLowerCase().includes(q) ||
      p.author.username.toLowerCase().includes(q) ||
      `${p.author.first_name} ${p.author.last_name}`.toLowerCase().includes(q)
  );

  const filteredPeople = allUsers.filter(
    (u) =>
      u.username !== currentUser.username &&
      (u.username.toLowerCase().includes(q) ||
        u.first_name.toLowerCase().includes(q) ||
        u.last_name.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q))
  );

  const filteredHashtags = hashtags.filter((h) =>
    h.tag.toLowerCase().includes(q.replace(/^#/, ""))
  );

  const handleFollow = async (username: string) => {
    const nowFollowing = await toggleFollow(username);
    showToast(nowFollowing ? `Following @${username}` : `Unfollowed @${username}`, "info");
  };

  return (
    <AppLayout>
      <div className="p-4 border-b border-slate-200 dark:border-white/5 sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search AI posts, software engineers, hashtags, or topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold no-scrollbar">
          {(["all", "posts", "people", "hashtags"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition-colors ${
                filter === tab
                  ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/25"
                  : "bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Trending Hashtags Section */}
        {(filter === "all" || filter === "hashtags") && (
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Trending Worldwide</span>
            </div>
            {filteredHashtags.length === 0 ? (
              <p className="text-xs text-slate-500">No hashtags match &ldquo;{searchTerm}&rdquo;.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {filteredHashtags.map((h, i) => (
                  <Link
                    key={i}
                    href={`/hashtag/${encodeURIComponent(h.tag)}`}
                    className="p-3 rounded-2xl glass-panel hover:border-sphere-500/40 transition-colors cursor-pointer block"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">#{h.tag}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{h.count}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Suggested People */}
        {(filter === "all" || filter === "people") && (
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              <Users className="w-4 h-4 text-sphere-500" />
              <span>Suggested Engineers &amp; Creators</span>
            </div>
            {filteredPeople.length === 0 ? (
              <p className="text-xs text-slate-500">No creators match &ldquo;{searchTerm}&rdquo;.</p>
            ) : (
              <div className="space-y-3">
                {filteredPeople.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl glass-panel"
                  >
                    <Link href={`/profile/${u.username}`} className="flex items-center gap-3 min-w-0">
                      <img
                        src={u.profile_picture}
                        alt={u.username}
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-sphere-500 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {u.first_name} {u.last_name}
                          </p>
                          {u.is_verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">@{u.username}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{u.bio}</p>
                      </div>
                    </Link>
                    <button
                      onClick={() => handleFollow(u.username)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl flex-shrink-0 transition-all ${
                        u.is_following
                          ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                          : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                      }`}
                    >
                      {u.is_following ? "Following" : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Explored Posts */}
        {(filter === "all" || filter === "posts") && (
          <div className="pt-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Top Posts
            </h4>
            {filteredPosts.length === 0 ? (
              <p className="text-xs text-slate-500">No posts match &ldquo;{searchTerm}&rdquo;.</p>
            ) : (
              <div className="-mx-4">
                {filteredPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
