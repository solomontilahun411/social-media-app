"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusCircle, MessageSquare, User, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const MobileNav: React.FC = () => {
  const pathname = usePathname();
  const { currentUser } = useAuth();

  const items = [
    { label: "Home", href: "/feed", icon: Home },
    { label: "Explore", href: "/explore", icon: Compass },
    { label: "Post", href: "/post/create", icon: PlusCircle, isCta: true },
    { label: "AI", href: "/ai-assistant", icon: Sparkles },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Profile", href: `/profile/${currentUser.username}`, icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/90 dark:bg-dark-950/90 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 flex items-center justify-around px-2 z-50">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        if (item.isCta) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="w-10 h-10 -mt-5 rounded-full bg-gradient-to-tr from-sphere-600 to-emerald-400 text-white flex items-center justify-center shadow-lg shadow-sphere-500/40 active:scale-95 transition-all"
            >
              <Icon className="w-5 h-5" />
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-1 px-3 text-[10px] font-bold ${
              isActive ? "text-sphere-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
