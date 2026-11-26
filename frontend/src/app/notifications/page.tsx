"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Heart, MessageCircle, UserPlus, Sparkles, CheckCheck } from "lucide-react";
import { mockNotifications } from "@/lib/mockData";
import { Notification } from "@/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [filter, setFilter] = useState<"all" | "mentions" | "verified">("all");

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case "comment":
        return <MessageCircle className="w-4 h-4 text-sphere-400" />;
      case "follow":
        return <UserPlus className="w-4 h-4 text-emerald-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <AppLayout>
      <div className="p-4 border-b border-slate-200 dark:border-white/5 sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold">Notification Center</h2>
          <p className="text-[11px] text-slate-500">Activity, mentions & AI moderation updates</p>
        </div>
        <button
          onClick={markAllRead}
          className="flex items-center gap-1.5 text-xs font-bold text-sphere-500 hover:text-sphere-400"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all read</span>
        </button>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-white/5">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 flex items-start gap-3.5 transition-colors ${
              n.is_read ? "bg-transparent opacity-80" : "bg-sphere-500/5 dark:bg-sphere-500/10"
            }`}
          >
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 mt-0.5">
              {getIcon(n.notification_type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <img
                  src={n.actor.profile_picture}
                  alt={n.actor.username}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {n.title}
                </p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {n.message}
              </p>
              <span className="text-[10px] text-slate-400 mt-1 block">{n.created_at}</span>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
