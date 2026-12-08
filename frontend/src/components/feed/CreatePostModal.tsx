"use client";

import React, { useState } from "react";
import { X, Sparkles, Image, Video, Hash, MapPin, Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { generateAICaption, moderateContentApi } from "@/lib/api";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: (content: string, mediaUrl?: string) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated,
}) => {
  const { currentUser } = useAuth();
  const { createPost } = useAppData();
  const { showToast } = useToast();
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"text" | "image" | "video">("text");
  const [location, setLocation] = useState("");
  const [showLocation, setShowLocation] = useState(false);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAiAssist = async () => {
    setIsAiGenerating(true);
    setModerationWarning(null);
    try {
      const topic = content.trim() || "Modern Full-Stack Architecture & AI";
      const data = await generateAICaption(topic, "engaging");
      const tags = (data.suggested_hashtags || []).slice(0, 4).join(" ");
      setContent(`${data.caption}${tags ? `\n\n${tags}` : ""}`);
      setIsAiGenerated(true);
      showToast("AI draft generated!", "success");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleInsertSampleMedia = (type: "image" | "video") => {
    setMediaType(type);
    if (type === "image" && !mediaUrl) {
      setMediaUrl(
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"
      );
    } else if (type === "video" && !mediaUrl) {
      setMediaUrl(
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSubmitting(true);
    setModerationWarning(null);
    try {
      const mod = await moderateContentApi(content.trim());
      if (!mod.is_safe) {
        setModerationWarning(
          mod.flags?.[0] || "Content flagged by AI Safety filter. Please revise."
        );
        setIsSubmitting(false);
        return;
      }

      const trimmedUrl = mediaUrl.trim();
      const resolvedType: "text" | "image" | "video" = trimmedUrl
        ? mediaType === "video"
          ? "video"
          : "image"
        : "text";

      if (onPostCreated) {
        onPostCreated(content.trim(), trimmedUrl || undefined);
      } else {
        await createPost({
          content: content.trim(),
          media_url: trimmedUrl || undefined,
          media_type: resolvedType,
          location: location.trim() || undefined,
          is_ai_generated: isAiGenerated,
        });
      }
      showToast("Post published to feed!", "success");
      setContent("");
      setMediaUrl("");
      setLocation("");
      setIsAiGenerated(false);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Create New Post
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={currentUser.profile_picture}
              alt={currentUser.username}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-sphere-500"
            />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                Public Post
              </span>
            </div>
          </div>

          <textarea
            rows={4}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setModerationWarning(null);
            }}
            placeholder="Share a thought, code snippet, or topic for AI to expand..."
            className="w-full text-sm p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white resize-none"
          />

          {moderationWarning && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{moderationWarning}</span>
            </div>
          )}

          {/* Optional Media URL input */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              Image or Video URL (Optional)
            </label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => {
                setMediaUrl(e.target.value);
                if (e.target.value.endsWith(".mp4")) setMediaType("video");
                else if (e.target.value) setMediaType("image");
              }}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
            />
          </div>

          {showLocation && (
            <div>
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Addis Ababa, Ethiopia"
                className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* AI Helper Banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-sphere-500/10 border border-sphere-500/20">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sphere-500" />
              <span className="text-xs font-bold text-sphere-600 dark:text-sphere-300">
                AI Caption &amp; Hashtag Assistant
              </span>
            </div>
            <button
              type="button"
              onClick={handleAiAssist}
              disabled={isAiGenerating}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-sphere-600 hover:bg-sphere-500 text-white flex items-center gap-1 transition-colors disabled:opacity-50"
            >
              {isAiGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>Generate with AI</span>
            </button>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1 text-slate-400">
              <button
                type="button"
                title="Add sample image"
                onClick={() => handleInsertSampleMedia("image")}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 hover:text-emerald-400"
              >
                <Image className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Add sample video"
                onClick={() => handleInsertSampleMedia("video")}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 hover:text-purple-400"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Insert hashtag"
                onClick={() => setContent((prev) => (prev ? `${prev} #BuildInPublic` : "#BuildInPublic "))}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 hover:text-sphere-400"
              >
                <Hash className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Add location"
                onClick={() => setShowLocation((prev) => !prev)}
                className={`p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 ${
                  showLocation ? "text-emerald-400" : ""
                }`}
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>
            <button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? "Publishing..." : "Publish Post"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
