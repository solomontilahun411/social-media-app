import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "SocialSphere AI | The Next-Gen Intelligent Social Network",
  description: "A modern, AI-powered social media ecosystem with real-time messaging, short reels, 24h stories, and AI copilots.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 relative">
        {/* Modern Ambient Aurora Mesh Gradients (Fixed in background) */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          {/* Top Left Violet/Indigo Orb */}
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-sphere-600/20 via-purple-600/15 to-transparent blur-[120px] dark:opacity-80" />

          {/* Top Right Cyan/Emerald Orb */}
          <div className="absolute top-1/4 -right-40 w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-emerald-500/15 via-teal-500/10 to-transparent blur-[140px] dark:opacity-70" />

          {/* Center Subtle Magenta Orb */}
          <div className="absolute top-2/3 left-1/3 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-gradient-to-r from-indigo-600/10 via-sphere-500/10 to-cyan-500/10 blur-[150px] dark:opacity-60" />

          {/* Bottom Left Dark Emerald Orb */}
          <div className="absolute -bottom-40 left-10 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[130px]" />

          {/* Tech Grid Pattern Texture */}
          <div className="absolute inset-0 cyber-grid opacity-70" />
          <div className="absolute inset-0 tech-lines opacity-40" />
        </div>

        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
