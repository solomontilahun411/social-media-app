"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Plus, Globe, Lock, X, Loader2 } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { MediaUploadField } from "@/components/common/MediaUploadField";

export default function CommunitiesPage() {
  const { communities, toggleCommunityJoin, createCommunity } = useAppData();
  const { showToast } = useToast();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleToggleJoin = async (slug: string, currentlyMember?: boolean) => {
    await toggleCommunityJoin(slug);
    showToast(currentlyMember ? "Left community" : "Joined community!", "success");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    setIsCreating(true);
    try {
      await createCommunity({
        name: name.trim(),
        description: description.trim(),
        is_private: isPrivate,
        avatar_url: avatarUrl || undefined,
      });
      showToast(`Community "${name.trim()}" created!`, "success");
      setName("");
      setDescription("");
      setAvatarUrl("");
      setIsPrivate(false);
      setIsCreateOpen(false);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-4 border-b border-slate-200 dark:border-white/5 sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold">Communities &amp; Channels</h2>
          <p className="text-[11px] text-slate-500">
            Collaborate with specialized tech guilds
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sphere-600 hover:bg-sphere-500 text-white text-xs font-bold shadow-md shadow-sphere-600/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Hub</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {communities.map((comm) => (
          <div
            key={comm.id}
            className="rounded-3xl glass-panel overflow-hidden border border-slate-200 dark:border-white/10 hover:border-sphere-500/30 transition-all shadow-sm"
          >
            {/* Banner */}
            <div className="h-28 w-full relative bg-dark-900">
              <img
                src={comm.banner_url}
                alt={comm.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/20 to-transparent" />
            </div>

            <div className="p-4 -mt-10 relative">
              <div className="flex items-end justify-between mb-3">
                <img
                  src={comm.avatar_url}
                  alt={comm.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white dark:ring-dark-950 shadow-xl"
                />
                <button
                  onClick={() => handleToggleJoin(comm.slug, comm.is_member)}
                  className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${
                    comm.is_member
                      ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                      : "bg-gradient-to-r from-sphere-600 to-emerald-500 text-white shadow-lg shadow-sphere-500/25"
                  }`}
                >
                  {comm.is_member ? "Joined" : "Join Guild"}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold">{comm.name}</h3>
                {comm.is_private ? (
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {comm.description}
              </p>

              <div className="flex items-center gap-4 text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-200 dark:border-white/5">
                <span className="font-bold text-slate-900 dark:text-white">
                  {comm.members_count.toLocaleString()} Members
                </span>
                <span>&bull;</span>
                <span>Created by @{comm.creator.username}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Community Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold">Launch a New Community Hub</h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">Community Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Addis AI Builders"
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What do members share and collaborate on here?"
                  className="w-full text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
                />
              </div>

              <MediaUploadField
                label="Community Avatar (Optional)"
                value={avatarUrl}
                onChange={(url) => setAvatarUrl(url)}
                allowVideo={false}
                previewHeightClass="max-h-28"
              />

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-white/5 cursor-pointer">
                <div>
                  <p className="text-xs font-bold">Private Guild</p>
                  <p className="text-[11px] text-slate-500">Require approval to join</p>
                </div>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-4 h-4 accent-purple-600"
                />
              </label>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 flex items-center justify-center gap-2"
              >
                {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Community</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
