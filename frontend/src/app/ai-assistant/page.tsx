"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Sparkles, Copy, Check, FileText, ShieldCheck, Send, AlertTriangle } from "lucide-react";
import { generateAICaption, moderateContentApi, summarizeTextApi } from "@/lib/api";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";

export default function AIAssistantPage() {
  const router = useRouter();
  const { createPost } = useAppData();
  const { showToast } = useToast();

  const [mode, setMode] = useState<"caption" | "summarize" | "moderate">("caption");

  // Caption generator state
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("technical");
  const [result, setResult] = useState<string | null>(null);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [provider, setProvider] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Summarizer state
  const [textToSummarize, setTextToSummarize] = useState("");
  const [summaryResult, setSummaryResult] = useState<{ summary: string; sentiment: string; provider?: string } | null>(null);

  // Moderation state
  const [textToModerate, setTextToModerate] = useState("");
  const [modResult, setModResult] = useState<{ is_safe: boolean; confidence: number; flags: string[] } | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const data = await generateAICaption(topic.trim(), tone);
      setResult(data.caption);
      setHashtags(data.suggested_hashtags || []);
      setProvider(data.provider || null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublishDraft = async () => {
    if (!result) return;
    await createPost({
      content: `${result}\n\n${hashtags.join(" ")}`.trim(),
      is_ai_generated: true,
    });
    showToast("AI draft published to your feed!", "success");
    router.push("/feed");
  };

  const handleSummarize = async () => {
    if (!textToSummarize.trim()) return;
    setIsGenerating(true);
    try {
      const data = await summarizeTextApi(textToSummarize.trim());
      setSummaryResult(data);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleModerate = async () => {
    if (!textToModerate.trim()) return;
    setIsGenerating(true);
    try {
      const data = await moderateContentApi(textToModerate.trim());
      setModResult(data);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(`${result}\n\n${hashtags.join(" ")}`);
    setCopied(true);
    showToast("Copied draft to clipboard!", "success");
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

        {/* Tool Switcher */}
        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-white/5">
          {[
            { id: "caption", label: "Post Writer", icon: Sparkles },
            { id: "summarize", label: "Summarizer", icon: FileText },
            { id: "moderate", label: "Safety Audit", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id as "caption" | "summarize" | "moderate")}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mode === item.id
                    ? "bg-sphere-600 text-white shadow-md shadow-sphere-600/25"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {mode === "caption" && (
          <>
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
                <label className="text-xs font-bold block mb-1">Tone &amp; Voice</label>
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

            {result && (
              <div className="p-5 rounded-3xl bg-slate-100 dark:bg-dark-900 border border-sphere-500/30 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Generated Draft {provider ? `(${provider})` : ""}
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

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {hashtags.map((h, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-semibold text-sphere-400 bg-sphere-500/10 px-2 py-0.5 rounded-lg"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handlePublishDraft}
                  className="w-full mt-2 py-2.5 rounded-xl bg-sphere-600 hover:bg-sphere-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Directly to Feed</span>
                </button>
              </div>
            )}
          </>
        )}

        {mode === "summarize" && (
          <>
            <div className="p-5 rounded-3xl glass-panel space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">
                  Paste Thread, Discussion, or Article
                </label>
                <textarea
                  rows={5}
                  value={textToSummarize}
                  onChange={(e) => setTextToSummarize(e.target.value)}
                  placeholder="Paste long discussion or technical post to distill into crisp key takeaways..."
                  className="w-full text-xs p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
                />
              </div>
              <button
                onClick={handleSummarize}
                disabled={!textToSummarize.trim() || isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 disabled:opacity-40"
              >
                {isGenerating ? "Summarizing..." : "Summarize Thread"}
              </button>
            </div>

            {summaryResult && (
              <div className="p-5 rounded-3xl glass-panel border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider">
                    AI Summary
                  </span>
                  <span className="text-[11px] text-slate-400">{summaryResult.sentiment}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {summaryResult.summary}
                </p>
              </div>
            )}
          </>
        )}

        {mode === "moderate" && (
          <>
            <div className="p-5 rounded-3xl glass-panel space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">
                  Check Post or Comment Safety
                </label>
                <textarea
                  rows={4}
                  value={textToModerate}
                  onChange={(e) => setTextToModerate(e.target.value)}
                  placeholder="Paste content to audit for spam, phishing, or policy violations..."
                  className="w-full text-xs p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 resize-none"
                />
              </div>
              <button
                onClick={handleModerate}
                disabled={!textToModerate.trim() || isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sphere-600 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-sphere-500/25 disabled:opacity-40"
              >
                {isGenerating ? "Auditing..." : "Run AI Safety Check"}
              </button>
            </div>

            {modResult && (
              <div
                className={`p-5 rounded-3xl glass-panel border space-y-2 ${
                  modResult.is_safe ? "border-emerald-500/30" : "border-rose-500/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      modResult.is_safe ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {modResult.is_safe ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    {modResult.is_safe ? "Content Approved (Safe)" : "Flagged for Review"}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Confidence {(modResult.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                {modResult.flags.length > 0 && (
                  <ul className="text-xs text-rose-400 list-disc list-inside space-y-1">
                    {modResult.flags.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
