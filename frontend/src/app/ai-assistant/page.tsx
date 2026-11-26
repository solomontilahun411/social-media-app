"use client";

import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Sparkles, Send, Bot, ShieldCheck, Zap, RefreshCw, Copy, Check } from "lucide-react";

export default function AIAssistantPage() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("technical");
  const [result, setResult] = useState<string | null>(null);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setResult(
        `🚀 Breakthroughs in ${topic} demand architecture that scales horizontally without sacrificing developer velocity. Modular components, strict type invariants, and automated verification turn ambitious prototypes into rock-solid production systems.`
      );
      setHashtags(["#SoftwareArchitecture", "#AI", "#FullStack", "#BuildInPublic", "#CleanCode"]);
      setIsGenerating(false);
    }, 700);
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(`${result}\n\n${hashtags.join(" ")}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-xl mx-auto space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sphere-500/10 text-emerald-400 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Autonomous Social Assistant</span>
          </div>
          <h2 className="text-2xl font-black">Sphere AI Studio</h2>
          <p className="text-xs text-slate-500 mt-1">
            Generate high-engagement technical posts, smart hashtags, thread summaries, and safety audits.
          </p>
        </div>

        <div className="p-5 rounded-3xl glass-panel space-y-4">
          <div>
            <label className="text-xs font-bold block mb-1">Topic or Code Focus</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Next.js 14 server components & Django REST API"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold block mb-1">Tone & Voice</label>
            <div className="grid grid-cols-3 gap-2">
              {["technical", "engaging", "casual"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`py-2 text-xs font-bold rounded-xl capitalize transition-colors ${
                    tone === t
                      ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/20"
                      : "bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? "Synthesizing..." : "Generate Post & Hashtags"}</span>
          </button>
        </div>

        {/* Generated Result Output */}
        {result && (
          <div className="p-5 rounded-3xl bg-slate-100 dark:bg-dark-900 border border-sphere-500/30 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Generated Draft
              </span>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1 text-xs text-sphere-400 hover:underline"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>

            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {result}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {hashtags.map((h, i) => (
                <span
                  key={i}
                  className="text-[11px] font-semibold text-sphere-400 bg-sphere-500/10 px-2 py-0.5 rounded-lg"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
