"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Heart, Send } from "lucide-react";
import { Story } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { formatStoryExpiry } from "@/lib/formatters";

export const StoriesBar: React.FC = () => {
  const { currentUser } = useAuth();
  const { stories, createStory } = useAppData();
  const { showToast } = useToast();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [likedStories, setLikedStories] = useState<Record<number, boolean>>({});
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newStoryUrl, setNewStoryUrl] = useState(
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80"
  );
  const [newStoryCaption, setNewStoryCaption] = useState("");

  const activeStory: Story | null =
    activeIndex !== null ? stories[activeIndex] || null : null;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return prev + 1 < stories.length ? prev + 1 : null;
    });
  }, [stories.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return prev > 0 ? prev - 1 : 0;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goNext, goPrev]);

  useEffect(() => {
    if (activeIndex === null || replyText.trim()) return;
    const timer = setTimeout(() => {
      goNext();
    }, 6000);
    return () => clearTimeout(timer);
  }, [activeIndex, replyText, goNext]);

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeStory) return;
    showToast(`Reply sent to @${activeStory.author.username}`, "success");
    setReplyText("");
    setReplySent(true);
    setTimeout(() => setReplySent(false), 2000);
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryUrl.trim()) return;
    await createStory({
      media_url: newStoryUrl.trim(),
      caption: newStoryCaption.trim(),
    });
    showToast("Your 24h story is now live!", "success");
    setNewStoryCaption("");
    setIsAddOpen(false);
  };

  return (
    <div className="py-4 px-4 border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-dark-900/40 backdrop-blur-md overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-3">
        {/* Add Story Button */}
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
        >
          <div className="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-sphere-500/50 flex items-center justify-center group-hover:border-sphere-500 transition-colors">
            <img
              src={currentUser.profile_picture}
              alt={currentUser.username}
              className="w-full h-full rounded-full object-cover"
            />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-sphere-600 text-white flex items-center justify-center ring-2 ring-white dark:ring-dark-950">
              <Plus className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
            Your Story
          </span>
        </button>

        {/* Stories list */}
        {stories.map((story, idx) => (
          <button
            type="button"
            key={story.id}
            onClick={() => setActiveIndex(idx)}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-amber-400 via-rose-500 to-sphere-600 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-full p-0.5 bg-white dark:bg-dark-950">
                <img
                  src={story.author.profile_picture}
                  alt={story.author.username}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
            <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[64px] truncate">
              {story.author.first_name}
            </span>
          </button>
        ))}
      </div>

      {/* Add Story Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold">Publish 24h Story</h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStory} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={newStoryUrl}
                  onChange={(e) => setNewStoryUrl(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              {newStoryUrl && (
                <div className="rounded-xl overflow-hidden h-44 border border-white/10">
                  <img src={newStoryUrl} alt="Story preview" className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <label className="text-xs font-bold block mb-1">Caption (Optional)</label>
                <input
                  type="text"
                  value={newStoryCaption}
                  onChange={(e) => setNewStoryCaption(e.target.value)}
                  placeholder="What are you working on right now?"
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25"
              >
                Share to Stories
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Story View Modal */}
      {activeStory && activeIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setActiveIndex(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-20"
          >
            <X className="w-6 h-6" />
          </button>

          {activeIndex > 0 && (
            <button
              onClick={goPrev}
              className="hidden sm:flex absolute left-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-20"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {activeIndex < stories.length - 1 && (
            <button
              onClick={goNext}
              className="hidden sm:flex absolute right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-20"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-sm w-full bg-dark-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
            <div className="absolute top-2.5 left-3 right-3 flex gap-1.5 z-20">
              {stories.map((s, i) => (
                <div key={s.id} className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      i <= activeIndex ? "bg-white w-full" : "w-0"
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="absolute top-6 left-4 right-4 flex items-center justify-between gap-3 z-10 bg-black/40 p-2 rounded-xl backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <img
                  src={activeStory.author.profile_picture}
                  alt={activeStory.author.username}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-sphere-500"
                />
                <div>
                  <p className="text-xs font-bold text-white">
                    {activeStory.author.first_name} {activeStory.author.last_name}
                  </p>
                  <p className="text-[10px] text-slate-300">
                    {formatStoryExpiry(activeStory.expires_at)}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-white/70 px-2">
                {activeIndex + 1} / {stories.length}
              </span>
            </div>

            <img
              src={activeStory.media_url}
              alt="Story"
              className="w-full h-[520px] object-cover"
            />

            <div className="p-4 bg-gradient-to-t from-dark-950 via-dark-950/80 to-transparent absolute bottom-0 left-0 right-0 space-y-3">
              {activeStory.caption && (
                <p className="text-sm font-medium text-white">{activeStory.caption}</p>
              )}
              <form onSubmit={handleReply} className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    replySent ? "Reply sent!" : `Reply to ${activeStory.author.first_name}...`
                  }
                  className="flex-1 bg-white/10 border border-white/20 rounded-full px-3.5 py-2 text-xs text-white placeholder-white/60 outline-none focus:border-sphere-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    setLikedStories((prev) => ({
                      ...prev,
                      [activeStory.id]: !prev[activeStory.id],
                    }))
                  }
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      likedStories[activeStory.id] ? "fill-rose-500 text-rose-500" : "text-white"
                    }`}
                  />
                </button>
                <button
                  type="submit"
                  className="p-2 rounded-full bg-sphere-600 hover:bg-sphere-500 text-white transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
