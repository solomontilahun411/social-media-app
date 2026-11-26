"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { Story } from "@/types";
import { mockStories } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";

export const StoriesBar: React.FC = () => {
  const { currentUser } = useAuth();
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  return (
    <div className="py-4 px-4 border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-dark-900/40 backdrop-blur-md overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-3">
        {/* Add Story Button */}
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group">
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
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Your Story</span>
        </div>

        {/* Stories list */}
        {mockStories.map((story) => (
          <div
            key={story.id}
            onClick={() => setActiveStory(story)}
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
          </div>
        ))}
      </div>

      {/* Story View Modal */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setActiveStory(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-sm w-full bg-dark-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
            <div className="absolute top-4 left-4 right-4 flex items-center gap-3 z-10 bg-black/40 p-2 rounded-xl backdrop-blur-sm">
              <img
                src={activeStory.author.profile_picture}
                alt={activeStory.author.username}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-sphere-500"
              />
              <div>
                <p className="text-xs font-bold text-white">{activeStory.author.first_name} {activeStory.author.last_name}</p>
                <p className="text-[10px] text-slate-300">{activeStory.expires_at}</p>
              </div>
            </div>
            <img
              src={activeStory.media_url}
              alt="Story"
              className="w-full h-[520px] object-cover"
            />
            {activeStory.caption && (
              <div className="p-4 bg-gradient-to-t from-dark-950 to-transparent absolute bottom-0 left-0 right-0">
                <p className="text-sm font-medium text-white">{activeStory.caption}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
