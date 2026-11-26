"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Users, Plus, Shield, Check, Globe, Lock } from "lucide-react";
import { mockCommunities } from "@/lib/mockData";
import { Community } from "@/types";

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>(mockCommunities);

  const toggleJoin = (slug: string) => {
    setCommunities((prev) =>
      prev.map((c) =>
        c.slug === slug
          ? {
              ...c,
              is_member: !c.is_member,
              members_count: c.is_member ? c.members_count - 1 : c.members_count + 1,
            }
          : c
      )
    );
  };

  return (
    <AppLayout>
      <div className="p-4 border-b border-slate-200 dark:border-white/5 sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold">Communities & Channels</h2>
          <p className="text-[11px] text-slate-500">Collaborate with specialized tech guilds</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sphere-600 hover:bg-sphere-500 text-white text-xs font-bold shadow-md shadow-sphere-600/20">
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
              <img src={comm.banner_url} alt={comm.name} className="w-full h-full object-cover" />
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
                  onClick={() => toggleJoin(comm.slug)}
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
    </AppLayout>
  );
}
