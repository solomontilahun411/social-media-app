"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Sparkles, Loader2, MapPin, ShieldAlert } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { generateAICaption, moderateContentApi } from "@/lib/api";

export default function CreatePostPage() {
  const router = useRouter();
  const { createPost } = useAppData();
  const { showToast } = useToast();

  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [location, setLocation] = useState("");
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  const handleAiGenerate = async () => {
    setIsAiGenerating(true);
    setWarning(null);
    try {
      const topic = content.trim() || "Autonomous AI & Full-Stack Engineering";
      const data = await generateAICaption(topic, "technical");
      const tags = (data.suggested_hashtags || []).slice(0, 4).join(" ");
      setContent(`${data.caption}${tags ? `\n\n${tags}` : ""}`);
      if (!mediaUrl) {
        setMediaUrl(
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"
        );
      }
      setIsAiGenerated(true);
      showToast("AI draft ready!", "success");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSubmitting(true);
    setWarning(null);
    try {
      const mod = await moderateContentApi(content.trim());
      if (!mod.is_safe) {
        setWarning(mod.flags?.[0] || "Post flagged by AI content safety filter.");
        setIsSubmitting(false);
        return;
      }

      await createPost({
        content: content.trim(),
        media_url: mediaUrl.trim() || undefined,
        media_type: mediaUrl.trim()
          ? mediaUrl.trim().endsWith(".mp4")
            ? "video"
            : "image"
          : "text",
        location: location.trim() || undefined,
        is_ai_generated: isAiGenerated,
      });
      showToast("Post published to feed!", "success");
      router.push("/feed");
    } finally {
      setIsSubmitting(false);
    }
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
              <p className="text-[11px] text-slate-400">
                Enter a topic below or click Auto-Draft
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAiGenerate}
            disabled={isAiGenerating}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sphere-600 hover:bg-sphere-500 text-white flex items-center gap-1 transition-colors disabled:opacity-50"
          >
            {isAiGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Auto-Draft</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 rounded-2xl glass-panel space-y-4">
          <textarea
            rows={5}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setWarning(null);
            }}
            placeholder="Write your post, technical insights, or questions..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white resize-none"
          />

          {warning && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{warning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold block mb-1">Image / Video URL</label>
              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" />
                <span>Location (Optional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Addis Ababa, Ethiopia"
                className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
              />
            </div>
          </div>

          {mediaUrl && (
            <div className="rounded-xl overflow-hidden border border-white/10 max-h-56">
              <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? "Publishing..." : "Publish to Community Feed"}</span>
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
