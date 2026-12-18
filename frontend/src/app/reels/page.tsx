"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Heart,
  MessageCircle,
  Share2,
  Music2,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Plus,
  X,
  Loader2,
} from "lucide-react";
import { mockReels } from "@/lib/mockData";
import { Reel } from "@/types";
import { createReelApi, fetchReelsApi, toggleLikeReelApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { MediaUploadField } from "@/components/common/MediaUploadField";

export default function ReelsPage() {
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [reels, setReels] = useState<Reel[]>(mockReels);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [audioTitle, setAudioTitle] = useState("Original Audio");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    let active = true;
    fetchReelsApi().then((items) => {
      if (active && items && items.length > 0) {
        setReels(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const currentReel = reels[activeIndex] || reels[0];

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1 < reels.length ? prev + 1 : prev));
  }, [reels.length]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCreateOpen) return;
      if (e.key === "ArrowDown") handleNext();
      if (e.key === "ArrowUp") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev, isCreateOpen]);

  const toggleLike = async (id: number) => {
    setReels((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              has_liked: !r.has_liked,
              likes_count: Math.max(0, r.likes_count + (r.has_liked ? -1 : 1)),
            }
          : r
      )
    );
    if (isAuthenticated) {
      const res = await toggleLikeReelApi(id);
      if (res) {
        setReels((prev) =>
          prev.map((r) =>
            r.id === id
              ? { ...r, has_liked: res.liked, likes_count: res.likes_count }
              : r
          )
        );
      }
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      showToast("Reel link copied!", "success");
    }
  };

  const handleCreateReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) {
      showToast("Please upload a short video or paste an MP4 URL.", "error");
      return;
    }
    setIsCreating(true);
    try {
      let created: Reel | null = null;
      if (isAuthenticated) {
        created = await createReelApi({
          video_url: videoUrl.trim(),
          caption: caption.trim(),
          audio_title: audioTitle.trim() || "Original Audio",
        });
      }
      const nextReel: Reel = created || {
        id: Date.now(),
        author: currentUser,
        video_url: videoUrl.trim(),
        caption: caption.trim(),
        audio_title: audioTitle.trim() || "Original Audio",
        views_count: 1,
        likes_count: 0,
        has_liked: false,
        created_at: new Date().toISOString(),
      };
      setReels((prev) => [nextReel, ...prev]);
      setActiveIndex(0);
      setVideoUrl("");
      setCaption("");
      setAudioTitle("Original Audio");
      setIsCreateOpen(false);
      showToast("Reel published!", "success");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AppLayout showRightSidebar={false}>
      <div className="h-[calc(100vh-4rem)] md:h-screen flex items-center justify-center p-2 relative">
        <div className="relative w-full max-w-sm h-full max-h-[700px] rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10 flex items-center justify-center">
          <video
            key={currentReel.id}
            src={currentReel.video_url}
            autoPlay
            loop
            muted={muted}
            playsInline
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80 pointer-events-none" />

          {/* Top Bar: Upload Reel + Mute */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sphere-600/90 hover:bg-sphere-500 text-white text-xs font-bold backdrop-blur-md shadow-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Reel</span>
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="p-2.5 rounded-full bg-black/45 backdrop-blur-md text-white hover:bg-black/70"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Right Floating Actions */}
          <div className="absolute right-4 bottom-20 flex flex-col items-center gap-5 z-20">
            <button
              onClick={() => toggleLike(currentReel.id)}
              className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <Heart
                  className={`w-6 h-6 ${
                    currentReel.has_liked ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
              </div>
              <span className="text-[11px] font-bold">{currentReel.likes_count}</span>
            </button>

            <button
              onClick={() => showToast("Use the Feed or Messages to discuss this Reel!", "info")}
              className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold">Reply</span>
            </button>

            <button
              onClick={handleShare}
              className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <Share2 className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold">Share</span>
            </button>
          </div>

          {/* Bottom Details & Author */}
          <div className="absolute bottom-6 left-4 right-16 z-20 text-white space-y-2">
            <Link
              href={`/profile/${currentReel.author.username}`}
              className="flex items-center gap-2 hover:underline"
            >
              <img
                src={currentReel.author.profile_picture}
                alt={currentReel.author.username}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-sphere-500"
              />
              <span className="text-xs font-bold">
                {currentReel.author.first_name} {currentReel.author.last_name}
              </span>
              {currentReel.author.is_verified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </Link>

            <p className="text-xs leading-relaxed text-slate-200 line-clamp-2">
              {currentReel.caption}
            </p>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400">
              <Music2 className="w-3.5 h-3.5 animate-spin-slow" />
              <span>{currentReel.audio_title}</span>
            </div>
          </div>

          {/* Vertical Navigation Chevrons */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-30">
            <button
              onClick={handlePrev}
              disabled={activeIndex === 0}
              className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 disabled:opacity-30 transition-all"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              disabled={activeIndex === reels.length - 1}
              className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 disabled:opacity-30 transition-all"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Create Reel Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold">Publish Short Reel</h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateReel} className="p-5 space-y-4">
              <MediaUploadField
                label="Short Video (MP4 / WEBM)"
                value={videoUrl}
                onChange={(url) => setVideoUrl(url)}
                accept="video/mp4,video/webm,video/quicktime"
                previewHeightClass="max-h-44"
                placeholder="https://commondatastorage.googleapis.com/...mp4"
              />
              <div>
                <label className="text-xs font-bold block mb-1">Caption</label>
                <textarea
                  rows={2}
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Describe your Reel..."
                  className="w-full text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Audio Track</label>
                <input
                  type="text"
                  value={audioTitle}
                  onChange={(e) => setAudioTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 flex items-center justify-center gap-2"
              >
                {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Publish Reel</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
