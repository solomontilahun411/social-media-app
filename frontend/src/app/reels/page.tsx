"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Heart, MessageCircle, Share2, Music2, CheckCircle2, ChevronUp, ChevronDown } from "lucide-react";
import { mockReels } from "@/lib/mockData";

export default function ReelsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState<Record<number, boolean>>({});

  const currentReel = mockReels[activeIndex];

  const handleNext = () => {
    if (activeIndex < mockReels.length - 1) setActiveIndex(activeIndex + 1);
  };

  const handlePrev = () => {
    if (activeIndex > 0) setActiveIndex(activeIndex - 1);
  };

  const toggleLike = (id: number) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <AppLayout showRightSidebar={false}>
      <div className="h-[calc(100vh-4rem)] md:h-screen flex items-center justify-center p-2 relative">
        <div className="relative w-full max-w-sm h-full max-h-[700px] rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10 flex items-center justify-center">
          {/* Simulated Video Player */}
          <video
            key={currentReel.id}
            src={currentReel.video_url}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />

          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80 pointer-events-none" />

          {/* Right Floating Actions */}
          <div className="absolute right-4 bottom-20 flex flex-col items-center gap-5 z-20">
            <button
              onClick={() => toggleLike(currentReel.id)}
              className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <Heart className={`w-6 h-6 ${liked[currentReel.id] ? "fill-rose-500 text-rose-500" : ""}`} />
              </div>
              <span className="text-[11px] font-bold">{currentReel.likes_count + (liked[currentReel.id] ? 1 : 0)}</span>
            </button>

            <button className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform">
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold">142</span>
            </button>

            <button className="flex flex-col items-center gap-1 text-white hover:scale-110 transition-transform">
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md">
                <Share2 className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold">Share</span>
            </button>
          </div>

          {/* Bottom Details & Author */}
          <div className="absolute bottom-6 left-4 right-16 z-20 text-white space-y-2">
            <div className="flex items-center gap-2">
              <img
                src={currentReel.author.profile_picture}
                alt={currentReel.author.username}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-sphere-500"
              />
              <span className="text-xs font-bold">{currentReel.author.first_name} {currentReel.author.last_name}</span>
              {currentReel.author.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </div>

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
              disabled={activeIndex === mockReels.length - 1}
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
