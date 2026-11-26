"use client";

import React, { useState } from "react";
import { X, Sparkles, Image, Video, Hash, MapPin, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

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
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  if (!isOpen) return null;

  const handleAiAssist = () => {
    setIsAiGenerating(true);
    setTimeout(() => {
      const generated = [
        "Architecting resilient systems requires balancing speed with maintainability. Today we tackled distributed caching and high-availability PostgreSQL clusters. 🚀💻 #Architecture #DevLife",
        "The power of multimodal AI copilots in daily engineering workflows is game changing. Clean code, verified tests, and seamless deployment! 💡🤖 #AI #FullStack",
        "Never stop experimenting. Built a real-time reactive feed with Next.js 14 & Django REST framework. Here is what we learned along the way! ⚡ #BuildInPublic",
      ];
      const randomCaption = generated[Math.floor(Math.random() * generated.length)];
      setContent(randomCaption);
      setIsAiGenerating(false);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    if (onPostCreated) {
      onPostCreated(content, mediaUrl);
    }
    setContent("");
    setMediaUrl("");
    onClose();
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
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening in tech today? Or ask AI to write one..."
            className="w-full text-sm p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white resize-none"
          />

          {/* Optional Media URL input */}
          <div>
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              Image / Media URL (Optional)
            </label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* AI Helper Banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-sphere-500/10 border border-sphere-500/20">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sphere-500" />
              <span className="text-xs font-bold text-sphere-600 dark:text-sphere-300">
                AI Caption & Hashtag Assistant
              </span>
            </div>
            <button
              type="button"
              onClick={handleAiAssist}
              disabled={isAiGenerating}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-sphere-600 hover:bg-sphere-500 text-white flex items-center gap-1 transition-colors disabled:opacity-50"
            >
              {isAiGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Generate with AI</span>
            </button>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1 text-slate-400">
              <button type="button" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><Image className="w-4 h-4" /></button>
              <button type="button" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><Video className="w-4 h-4" /></button>
              <button type="button" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><Hash className="w-4 h-4" /></button>
              <button type="button" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><MapPin className="w-4 h-4" /></button>
            </div>
            <button
              type="submit"
              disabled={!content.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40"
            >
              Publish Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
