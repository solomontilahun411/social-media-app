"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { mockPosts, mockUsers } from "@/lib/mockData";
import { PostCard } from "@/components/feed/PostCard";
import {
  MapPin,
  Link as LinkIcon,
  Calendar,
  CheckCircle2,
  Settings,
  UserPlus,
  Grid,
  Image,
  Heart,
  Bookmark
} from "lucide-react";

export default function ProfilePage() {
  const params = useParams();
  const username = params?.username as string;
  const { currentUser, allUsers } = useAuth();

  const user = allUsers.find((u) => u.username === username) || currentUser;
  const isSelf = currentUser.username === user.username;

  const [activeTab, setActiveTab] = useState<"posts" | "media" | "likes" | "bookmarks">("posts");
  const [isFollowing, setIsFollowing] = useState(false);

  const userPosts = mockPosts.filter((p) => p.author.username === user.username);

  return (
    <AppLayout>
      {/* Cover Photo */}
      <div className="h-44 md:h-56 w-full relative bg-dark-900">
        <img
          src={user.cover_photo}
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
      </div>

      {/* Profile Header Details */}
      <div className="px-5 pb-5 -mt-16 relative">
        <div className="flex items-end justify-between mb-4">
          <div className="relative">
            <img
              src={user.profile_picture}
              alt={user.username}
              className="w-28 h-28 rounded-full object-cover ring-4 ring-white dark:ring-dark-950 shadow-2xl"
            />
            {user.is_verified && (
              <div className="absolute bottom-1 right-1 p-1 bg-dark-950 rounded-full">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isSelf ? (
              <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors">
                <Settings className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={() => setIsFollowing(!isFollowing)}
                className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  isFollowing
                    ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                    : "bg-gradient-to-r from-sphere-600 to-emerald-500 text-white shadow-lg shadow-sphere-500/25"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isFollowing ? "Following" : "Follow"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Names & Bio */}
        <h2 className="text-xl font-extrabold flex items-center gap-1.5">
          <span>{user.first_name} {user.last_name}</span>
          {user.is_verified && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </h2>
        <p className="text-xs text-slate-500">@{user.username}</p>

        <p className="text-xs text-slate-700 dark:text-slate-300 mt-3 leading-relaxed max-w-lg">
          {user.bio}
        </p>

        {/* Metadata info */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-3">
          {user.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>{user.location}</span>
            </div>
          )}
          {user.website && (
            <div className="flex items-center gap-1">
              <LinkIcon className="w-3.5 h-3.5 text-sphere-500" />
              <a href={user.website} target="_blank" rel="noreferrer" className="text-sphere-400 hover:underline">
                {user.website.replace("https://", "")}
              </a>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined 2026</span>
          </div>
        </div>

        {/* Metrics Followers / Following */}
        <div className="flex items-center gap-5 text-xs mt-4 pt-3 border-t border-slate-200 dark:border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">{user.following_count}</span>
            <span className="text-slate-500">Following</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">{user.followers_count}</span>
            <span className="text-slate-500">Followers</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">{userPosts.length}</span>
            <span className="text-slate-500">Posts</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-around border-t border-b border-slate-200 dark:border-white/5 text-xs font-bold">
        {[
          { id: "posts", label: "Posts", icon: Grid },
          { id: "media", label: "Media", icon: Image },
          { id: "likes", label: "Likes", icon: Heart },
          { id: "bookmarks", label: "Saved", icon: Bookmark },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 relative ${
                isActive ? "text-sphere-600 dark:text-emerald-400" : "text-slate-500"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sphere-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feed Content */}
      <div>
        {userPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </AppLayout>
  );
}
