"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { RightSidebar } from "./RightSidebar";
import { MobileNav } from "./MobileNav";
import { CreatePostModal } from "../feed/CreatePostModal";

interface AppLayoutProps {
  children: React.ReactNode;
  showRightSidebar?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  showRightSidebar = true,
}) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="min-h-screen flex justify-center bg-transparent text-slate-900 dark:text-slate-100">
      {/* Left Sidebar (Desktop) */}
      <div className="hidden md:block">
        <Sidebar onOpenCreatePost={() => setIsCreateOpen(true)} />
      </div>

      {/* Main Content Feed Area */}
      <main className="flex-1 max-w-2xl min-h-screen border-r border-slate-200 dark:border-white/5 pb-20 md:pb-8 bg-white/40 dark:bg-dark-950/40 backdrop-blur-md">
        {children}
      </main>

      {/* Right Sidebar (Desktop) */}
      {showRightSidebar && <RightSidebar />}

      {/* Bottom Nav (Mobile) */}
      <MobileNav />

      {/* Create Post Modal */}
      {isCreateOpen && (
        <CreatePostModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      )}
    </div>
  );
};
