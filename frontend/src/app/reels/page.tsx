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
} from "lucide-react";
import { mockReels } from "@/lib/mockData";
import { Reel } from "@/types";
import { fetchReelsApi, toggleLikeReelApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function ReelsPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [reels, setReels] = useState<Reel[]>(mockReels);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);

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
      if (e.key === "ArrowDown") handleNext();
      if (e.key === "ArrowUp") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev]);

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

          {/* Top Audio Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-black/45 backdrop-blur-md text-white hover:bg-black/70 z-20"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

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
              onClick={() => showToast("Reel comments coming soon!", "info")}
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
    </AppLayout>
  );
}
