"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StoriesBar } from "@/components/feed/StoriesBar";
import { PostCard } from "@/components/feed/PostCard";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { mockPosts } from "@/lib/mockData";
import { fetchFeedPosts } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Sparkles, Image, Video, Hash } from "lucide-react";
import { Post } from "@/types";

export default function FeedPage() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<"forYou" | "following" | "trending">("forYou");
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchFeedPosts().then(({ posts: loaded }) => {
      if (active && loaded.length > 0) {
        setPosts(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleNewPost = (content: string, mediaUrl?: string) => {
    const newPostObj: Post = {
      id: Date.now(),
      author: currentUser,
      content,
      media_type: mediaUrl ? "image" : "text",
      media_url: mediaUrl,
      likes_count: 0,
      comments_count: 0,
      views_count: 1,
      has_liked: false,
      has_bookmarked: false,
      created_at: "Just now",
    };
    setPosts([newPostObj, ...posts]);
  };

  return (
    <AppLayout>
      {/* Top Header with Feed Tabs */}
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
        <div className="flex items-center justify-around text-xs font-bold py-3 px-4">
          <button
            onClick={() => setActiveTab("forYou")}
            className={`py-1 px-4 relative ${
              activeTab === "forYou" ? "text-slate-900 dark:text-white" : "text-slate-500"
            }`}
          >
            For You
            {activeTab === "forYou" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sphere-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={`py-1 px-4 relative ${
              activeTab === "following" ? "text-slate-900 dark:text-white" : "text-slate-500"
            }`}
          >
            Following
            {activeTab === "following" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sphere-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("trending")}
            className={`py-1 px-4 relative ${
              activeTab === "trending" ? "text-slate-900 dark:text-white" : "text-slate-500"
            }`}
          >
            Trending
            {activeTab === "trending" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sphere-500 rounded-full" />
            )}
          </button>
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
            What's on your mind or in your code? Ask AI to assist...
          </button>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 dark:border-white/5 text-xs text-slate-500 px-2">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 hover:text-sphere-400">
              <Image className="w-4 h-4 text-emerald-400" />
              <span>Photo</span>
            </button>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 hover:text-sphere-400">
              <Video className="w-4 h-4 text-purple-400" />
              <span>Video</span>
            </button>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 hover:text-sphere-400">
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
      <div>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {/* Create Modal */}
      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPostCreated={handleNewPost}
      />
    </AppLayout>
  );
}
