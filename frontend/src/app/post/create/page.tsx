"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Sparkles, Image, Video, Hash, MapPin, Send, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function CreatePostPage() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const handleAiGenerate = () => {
    setIsAiGenerating(true);
    setTimeout(() => {
      setContent(
        "🚀 Autonomous multi-agent pipelines are reshaping full-stack engineering. Today we tested high-speed distributed inference with zero latency dropouts. Have you integrated autonomous tools in your stack yet? 👇 #AI #SoftwareArchitecture #BuildInPublic"
      );
      setMediaUrl("https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80");
      setIsAiGenerating(false);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/feed");
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-black">Create Post Studio</h2>
          <p className="text-xs text-slate-500 mt-1">
            Craft multimedia posts with native AI caption and hashtag suggestions.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-sphere-500/10 border border-sphere-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <div>
              <p className="text-xs font-bold text-sphere-400">AI Prompt Studio</p>
              <p className="text-[11px] text-slate-400">Instant technical captions & hashtags</p>
            </div>
          </div>
          <button
            onClick={handleAiGenerate}
            disabled={isAiGenerating}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sphere-600 hover:bg-sphere-500 text-white flex items-center gap-1 transition-colors disabled:opacity-50"
          >
            {isAiGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Auto-Draft</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 rounded-2xl glass-panel space-y-4">
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your post, technical insights, or questions..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white resize-none"
          />

          <div>
            <label className="text-xs font-bold block mb-1">Image URL</label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
            />
          </div>

          {mediaUrl && (
            <div className="rounded-xl overflow-hidden border border-white/10 max-h-56">
              <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <button
            type="submit"
            disabled={!content.trim()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40"
          >
            Publish to Community Feed
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
