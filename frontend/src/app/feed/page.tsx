"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StoriesBar } from "@/components/feed/StoriesBar";
import { PostCard } from "@/components/feed/PostCard";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { Sparkles, Image, Video } from "lucide-react";

export default function FeedPage() {
  const { currentUser } = useAuth();
  const { posts, isLoadingPosts, refreshFeed } = useAppData();
  const [activeTab, setActiveTab] = useState<"forYou" | "following" | "trending">("forYou");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTabChange = (tab: "forYou" | "following" | "trending") => {
    setActiveTab(tab);
    refreshFeed(tab);
  };

  return (
    <AppLayout>
      {/* Top Header with Feed Tabs */}
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
        <div className="flex items-center justify-around text-xs font-bold py-3 px-4">
          {(
            [
              { id: "forYou", label: "For You" },
              { id: "following", label: "Following" },
              { id: "trending", label: "Trending" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`py-1 px-4 relative transition-colors ${
                activeTab === tab.id
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sphere-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Bar */}
      <StoriesBar />

      {/* Quick Create Post Box */}
      <div className="p-4 border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-dark-900/30">
        <div className="flex items-center gap-3">
          <img
            src={currentUser.profile_picture}
            alt={currentUser.username}
            className="w-10 h-10 rounded-full object-cover ring-1 ring-sphere-500"
          />
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-1 text-left px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-500 hover:border-sphere-500 transition-colors"
          >
            What&apos;s on your mind or in your code? Ask AI to assist...
          </button>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 dark:border-white/5 text-xs text-slate-500 px-2">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 hover:text-sphere-400"
            >
              <Image className="w-4 h-4 text-emerald-400" />
              <span>Photo</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 hover:text-sphere-400"
            >
              <Video className="w-4 h-4 text-purple-400" />
              <span>Video</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 hover:text-sphere-400"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Assist</span>
            </button>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-sphere-600 text-white font-bold text-xs hover:bg-sphere-500 transition-colors"
          >
            Post
          </button>
        </div>
      </div>

      {/* Posts Feed */}
      {isLoadingPosts && posts.length === 0 ? (
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-4 rounded-2xl glass-panel animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 w-32 bg-slate-200 dark:bg-white/10 rounded" />
                  <div className="h-2.5 w-24 bg-slate-200 dark:bg-white/10 rounded" />
                </div>
              </div>
              <div className="h-16 bg-slate-200 dark:bg-white/10 rounded-xl" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="p-12 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            No posts in this feed yet
          </p>
          <p className="text-xs text-slate-500">
            Follow more creators or publish the first post!
          </p>
        </div>
      ) : (
        <div>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <CreatePostModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </AppLayout>
  );
}
