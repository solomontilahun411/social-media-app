"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Compass,
  PlaySquare,
  MessageSquare,
  Users,
  Bell,
  Sparkles,
  User,
  Settings,
  ShieldAlert,
  PlusCircle,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";

interface SidebarProps {
  onOpenCreatePost?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenCreatePost }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isDarkMode, toggleTheme, logout, isAuthenticated } = useAuth();
  const { unreadNotificationsCount, unreadMessagesCount, dataSource } = useAppData();
  const { showToast } = useToast();

  const navItems = [
    { label: "Home Feed", href: "/feed", icon: Home },
    { label: "Explore & Trending", href: "/explore", icon: Compass },
    { label: "Reels & Shorts", href: "/reels", icon: PlaySquare, badge: "New" },
    {
      label: "Messages",
      href: "/messages",
      icon: MessageSquare,
      badge: unreadMessagesCount > 0 ? String(unreadMessagesCount) : undefined,
    },
    { label: "Communities", href: "/communities", icon: Users },
    {
      label: "Notifications",
      href: "/notifications",
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? String(unreadNotificationsCount) : undefined,
    },
    { label: "AI Copilot", href: "/ai-assistant", icon: Sparkles, highlight: true },
    { label: "My Profile", href: `/profile/${currentUser.username}`, icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
    { label: "Admin Console", href: "/admin", icon: ShieldAlert },
  ];

  const handleLogout = () => {
    logout();
    showToast("Signed out of your session.", "info");
    router.push("/auth/login");
  };

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col justify-between p-4 border-r border-slate-200 dark:border-white/5 bg-white/70 dark:bg-dark-950/80 backdrop-blur-xl">
      <div className="overflow-y-auto no-scrollbar">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center justify-between px-3 py-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sphere-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white font-extrabold shadow-lg shadow-sphere-500/25">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-sphere-600 via-purple-500 to-emerald-400 bg-clip-text text-transparent">
                SocialSphere
              </h1>
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    dataSource === "api" ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <p className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase">
                  {isAuthenticated ? "Synced Live" : dataSource === "api" ? "API Ready" : "Demo Mode"}
                </p>
              </div>
            </div>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/feed" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-sphere-600 text-white shadow-lg shadow-sphere-600/30"
                    : item.highlight
                    ? "text-sphere-400 hover:bg-sphere-500/10 dark:hover:bg-sphere-500/15"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : ""}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? "bg-white text-sphere-700"
                        : "bg-sphere-500/20 text-sphere-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Quick Post Button */}
        <div className="mt-5 px-1">
          {onOpenCreatePost ? (
            <button
              onClick={onOpenCreatePost}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sphere-600 via-indigo-600 to-emerald-500 text-white font-bold text-sm shadow-xl shadow-sphere-600/25 hover:brightness-110 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Post</span>
            </button>
          ) : (
            <Link
              href="/post/create"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sphere-600 via-indigo-600 to-emerald-500 text-white font-bold text-sm shadow-xl shadow-sphere-600/25 hover:brightness-110 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Post</span>
            </Link>
          )}
        </div>
      </div>

      {/* Footer / Profile Switcher / Theme Toggle */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/5 space-y-2.5">
        <div className="flex items-center justify-between px-2">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
            <span>{isDarkMode ? "Light" : "Dark"}</span>
          </button>
          <button
            onClick={handleLogout}
            className="text-xs text-rose-400 hover:underline flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? "Logout" : "Switch"}</span>
          </button>
        </div>

        {/* Current User Card */}
        <Link
          href={`/profile/${currentUser.username}`}
          className="flex items-center gap-3 p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
        >
          <img
            src={currentUser.profile_picture}
            alt={currentUser.username}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-sphere-500/50"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate text-slate-900 dark:text-white">
              {currentUser.first_name} {currentUser.last_name}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              @{currentUser.username}
            </p>
          </div>
        </Link>

        {/* Developer Attribution Credit Badge */}
        <div className="px-2 pt-1 text-[10px] text-slate-500 dark:text-slate-400 space-y-1">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Developed by{" "}
            <a
              href="https://solomon-portifolio.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 font-bold hover:underline"
            >
              Solomon Tilahun
            </a>
          </p>
          <div className="flex items-center gap-2 text-[9px] text-slate-400">
            <a
              href="https://github.com/solomontilahun411"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              GitHub
            </a>
            <span>&bull;</span>
            <a
              href="https://solomon-portifolio.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              Portfolio
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
};
