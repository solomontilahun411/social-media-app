"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Heart, MessageCircle, UserPlus, Sparkles, CheckCheck } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { formatRelativeTime } from "@/lib/formatters";

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, markAllNotificationsRead, markNotificationRead } = useAppData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<"all" | "unread" | "mentions" | "ai">("all");

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.is_read;
    if (filter === "mentions") return n.notification_type === "comment" || n.notification_type === "mention";
    if (filter === "ai") return n.notification_type === "ai_alert";
    return true;
  });

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
    showToast("All notifications marked as read", "success");
  };

  const handleNotificationClick = async (id: number, targetUrl: string) => {
    await markNotificationRead(id);
    if (targetUrl) {
      router.push(targetUrl);
    }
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
      <div className="p-4 border-b border-slate-200 dark:border-white/5 sticky top-0 z-20 bg-white/80 dark:bg-dark-950/80 backdrop-blur-xl space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold">Notification Center</h2>
            <p className="text-[11px] text-slate-500">
              Activity, mentions &amp; AI moderation updates
            </p>
          </div>
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-1.5 text-xs font-bold text-sphere-500 hover:text-sphere-400"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          {(
            [
              { id: "all", label: "All" },
              { id: "unread", label: "Unread" },
              { id: "mentions", label: "Replies & Mentions" },
              { id: "ai", label: "AI Alerts" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                filter === tab.id
                  ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/25"
                  : "bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-white/5">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No notifications in this view.
          </div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleNotificationClick(n.id, n.target_url)}
              className={`w-full text-left p-4 flex items-start gap-3.5 transition-colors hover:bg-slate-100/60 dark:hover:bg-white/5 ${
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
                  {!n.is_read && (
                    <span className="w-2 h-2 rounded-full bg-sphere-500 flex-shrink-0 ml-auto" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {n.message}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {formatRelativeTime(n.created_at)}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </AppLayout>
  );
}
