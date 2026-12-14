"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import { PostCard } from "@/components/feed/PostCard";
import { MediaUploadField } from "@/components/common/MediaUploadField";
import { User } from "@/types";
import { fetchUserProfile, startDirectMessageApi } from "@/lib/api";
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
  Bookmark,
  MessageSquare,
  X,
  Loader2,
} from "lucide-react";

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = decodeURIComponent((params?.username as string) || "");
  const { currentUser, allUsers, isAuthenticated, toggleFollow, updateProfile } = useAuth();
  const { posts, setConversations } = useAppData();
  const { showToast } = useToast();

  const knownUser = allUsers.find((u) => u.username === username);
  const [remoteUser, setRemoteUser] = useState<User | null>(null);
  const user: User = knownUser || remoteUser || currentUser;
  const isSelf = currentUser.username === user.username;

  const [activeTab, setActiveTab] = useState<"posts" | "media" | "likes" | "bookmarks">("posts");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [firstName, setFirstName] = useState(currentUser.first_name);
  const [lastName, setLastName] = useState(currentUser.last_name);
  const [bio, setBio] = useState(currentUser.bio);
  const [location, setLocation] = useState(currentUser.location);
  const [website, setWebsite] = useState(currentUser.website);
  const [profilePicture, setProfilePicture] = useState(currentUser.profile_picture);
  const [coverPhoto, setCoverPhoto] = useState(currentUser.cover_photo);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!knownUser && username) {
      fetchUserProfile(username).then((u) => {
        if (active && u) setRemoteUser(u);
      });
    }
    return () => {
      active = false;
    };
  }, [knownUser, username]);

  const openEditModal = () => {
    setFirstName(currentUser.first_name);
    setLastName(currentUser.last_name);
    setBio(currentUser.bio);
    setLocation(currentUser.location);
    setWebsite(currentUser.website);
    setProfilePicture(currentUser.profile_picture);
    setCoverPhoto(currentUser.cover_photo);
    setIsEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        website: website.trim(),
        profile_picture: profilePicture.trim() || currentUser.profile_picture,
        cover_photo: coverPhoto.trim() || currentUser.cover_photo,
      });
      showToast("Profile updated!", "success");
      setIsEditOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFollow = async () => {
    const nowFollowing = await toggleFollow(user.username);
    showToast(nowFollowing ? `Following @${user.username}` : `Unfollowed @${user.username}`, "info");
  };

  const handleMessage = async () => {
    if (isAuthenticated) {
      const conv = await startDirectMessageApi(user.username);
      if (conv) {
        setConversations((prev) =>
          prev.some((c) => c.id === conv.id) ? prev : [conv, ...prev]
        );
      }
    }
    router.push("/messages");
  };

  const userPosts = posts.filter((p) => p.author.username === user.username);
  const displayedPosts =
    activeTab === "posts"
      ? userPosts
      : activeTab === "media"
      ? userPosts.filter((p) => Boolean(p.media_url))
      : activeTab === "likes"
      ? posts.filter((p) => p.has_liked)
      : posts.filter((p) => p.has_bookmarked);

  const joinedYear = user.created_at
    ? new Date(user.created_at).getFullYear() || 2026
    : 2026;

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
              <button
                onClick={openEditModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleMessage}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                  title="Send direct message"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  onClick={handleFollow}
                  className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                    user.is_following
                      ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                      : "bg-gradient-to-r from-sphere-600 to-emerald-500 text-white shadow-lg shadow-sphere-500/25"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{user.is_following ? "Following" : "Follow"}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <h2 className="text-xl font-extrabold flex items-center gap-1.5">
          <span>
            {user.first_name} {user.last_name}
          </span>
          {user.is_verified && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </h2>
        <p className="text-xs text-slate-500">@{user.username}</p>

        <p className="text-xs text-slate-700 dark:text-slate-300 mt-3 leading-relaxed max-w-lg">
          {user.bio}
        </p>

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
              <a
                href={user.website}
                target="_blank"
                rel="noreferrer"
                className="text-sphere-400 hover:underline"
              >
                {user.website.replace(/^https?:\/\//, "")}
              </a>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined {joinedYear}</span>
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs mt-4 pt-3 border-t border-slate-200 dark:border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">
              {user.following_count}
            </span>
            <span className="text-slate-500">Following</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">
              {user.followers_count}
            </span>
            <span className="text-slate-500">Followers</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white">
              {userPosts.length}
            </span>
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
              onClick={() =>
                setActiveTab(tab.id as "posts" | "media" | "likes" | "bookmarks")
              }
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
        {displayedPosts.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Nothing in {activeTab} yet.
          </div>
        ) : (
          displayedPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-extrabold">Edit Profile</h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <MediaUploadField
                label="Profile Picture"
                value={profilePicture}
                onChange={(url) => setProfilePicture(url)}
                allowVideo={false}
                previewHeightClass="max-h-28"
              />
              <MediaUploadField
                label="Cover Photo"
                value={coverPhoto}
                onChange={(url) => setCoverPhoto(url)}
                allowVideo={false}
                previewHeightClass="max-h-28"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold block mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Website</label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
                />
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 flex items-center justify-center gap-2"
              >
                {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Profile</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
