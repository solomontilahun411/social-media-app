"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Link2, Image as ImageIcon } from "lucide-react";
import { uploadMediaApi } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

interface MediaUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string, mediaType?: "image" | "video") => void;
  accept?: string;
  allowVideo?: boolean;
  previewHeightClass?: string;
  placeholder?: string;
}

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  label = "Upload Image or Video",
  value,
  onChange,
  accept = "image/*,video/mp4,video/webm",
  allowVideo = true,
  previewHeightClass = "max-h-48",
  placeholder = "https://images.unsplash.com/...",
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!allowVideo && file.type.startsWith("video/")) {
      showToast("Please select an image file.", "error");
      return;
    }
    setIsUploading(true);
    try {
      const res = await uploadMediaApi(file);
      if (res.error) {
        showToast(res.error, "error");
        return;
      }
      onChange(res.url, res.media_type);
      showToast(
        res.source === "api"
          ? "Media uploaded to server!"
          : "Media attached locally!",
        "success"
      );
    } catch {
      showToast("Could not process selected file.", "error");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const isVideoUrl =
    value.endsWith(".mp4") ||
    value.endsWith(".webm") ||
    value.startsWith("data:video/");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="text-[11px] font-semibold text-sphere-500 hover:underline flex items-center gap-1"
        >
          <Link2 className="w-3 h-3" />
          <span>{showUrlInput ? "Hide URL field" : "Paste URL instead"}</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => !isUploading && inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border border-dashed p-3 transition-colors flex items-center justify-between gap-3 ${
          isDragging
            ? "border-sphere-500 bg-sphere-500/10"
            : "border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:border-sphere-500/60"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-lg bg-sphere-500/15 text-sphere-500 flex-shrink-0">
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
              {isUploading
                ? "Uploading media..."
                : "Click or drag file from your computer"}
            </p>
            <p className="text-[10px] text-slate-500">
              {allowVideo
                ? "JPG, PNG, GIF, WEBP, MP4, WEBM (max 25MB)"
                : "JPG, PNG, GIF, WEBP (max 25MB)"}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white flex-shrink-0">
          Browse
        </span>
      </div>

      {showUrlInput && (
        <input
          type="url"
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next, next.endsWith(".mp4") || next.endsWith(".webm") ? "video" : "image");
          }}
          placeholder={placeholder}
          className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
        />
      )}

      {value && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-dark-950">
          {isVideoUrl ? (
            <video
              src={value}
              controls
              className={`w-full ${previewHeightClass} object-cover`}
            />
          ) : (
            <img
              src={value}
              alt="Selected media preview"
              className={`w-full ${previewHeightClass} object-cover`}
            />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("", "image");
            }}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors"
            title="Remove media"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-[10px] font-semibold text-white flex items-center gap-1">
            <ImageIcon className="w-3 h-3 text-emerald-400" />
            <span>Ready</span>
          </div>
        </div>
      )}
    </div>
  );
};
