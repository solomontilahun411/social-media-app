"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Zap, Users, MessageSquare, PlaySquare, Compass, Github, ExternalLink } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-white selection:bg-sphere-500 selection:text-white flex flex-col justify-between">
      <div>
        {/* Top Navbar */}
        <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sphere-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-sphere-500/25">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-black bg-gradient-to-r from-sphere-600 via-purple-500 to-emerald-400 bg-clip-text text-transparent">
                SocialSphere AI
              </h1>
              <p className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase">
                Intelligent Social
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="text-xs font-bold px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/feed"
              className="text-xs font-bold px-5 py-2.5 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all"
            >
              Enter App
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-16 text-center relative">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-sphere-500/15 rounded-full blur-[140px] pointer-events-none -z-10" />

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sphere-500/10 border border-sphere-500/20 text-sphere-500 dark:text-sphere-300 text-xs font-bold mb-6">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>The Next-Generation AI-Driven Social Ecosystem</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto mb-6 break-words">
            Connect, Create & Collaborate with{" "}
            <span className="bg-gradient-to-r from-sphere-500 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
              Native AI Superpowers
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
            The best of Twitter, Instagram, WhatsApp, and Telegram in one cohesive platform. Featuring real-time messaging, vertical reels, 24h stories, and an autonomous AI copilot.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/feed"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sphere-600 via-indigo-600 to-emerald-500 text-white font-extrabold text-sm shadow-xl shadow-sphere-500/30 hover:brightness-110 active:scale-95 transition-all"
            >
              <span>Explore Live Feed</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-extrabold text-sm hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
            >
              Create Free Account
            </Link>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-left">
            <div className="p-6 rounded-3xl glass-panel relative overflow-hidden group hover:border-sphere-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-sphere-500/10 text-sphere-500 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold mb-2">Multimodal AI Copilot</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Auto-generate viral captions, extract trending hashtags, summarize long group discussions, and audit content safety natively.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-panel relative overflow-hidden group hover:border-emerald-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold mb-2">Real-Time Messaging</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                One-to-one encrypted chats, dynamic group channels, typing indicators, read receipts, and voice attachments.
              </p>
            </div>

            <div className="p-6 rounded-3xl glass-panel relative overflow-hidden group hover:border-purple-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
                <PlaySquare className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold mb-2">Reels & 24h Stories</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Vertical short video player with seamless swipe transitions, audio soundtracks, and disappearing 24-hour stories.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 py-6 px-6 bg-white/60 dark:bg-dark-950/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-white">SocialSphere AI © 2026</span>
            <span>&bull;</span>
            <span>
              Developed by{" "}
              <a
                href="https://solomon-portifolio.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="font-extrabold text-sphere-500 dark:text-emerald-400 hover:underline"
              >
                Solomon Tilahun
              </a>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/solomontilahun411"
              target="_blank"
              rel="noreferrer"
              className="hover:text-sphere-400 transition-colors flex items-center gap-1 font-semibold"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
            <span>&bull;</span>
            <a
              href="https://solomon-portifolio.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-400 transition-colors flex items-center gap-1 font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
