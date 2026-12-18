"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Share2,
  CheckCircle2,
  Sparkles,
  Send,
  MoreHorizontal,
  Trash2,
  Copy,
  Loader2,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { Comment, Post } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useToast } from "@/context/ToastContext";
import {
  createPostCommentApi,
  fetchPostCommentsApi,
  summarizeTextApi,
} from "@/lib/api";
import { formatRelativeTime } from "@/lib/formatters";

interface PostCardProps {
  post: Post;
}

function renderRichContent(text: string) {
  const parts = text.split(/(#[A-Za-z0-9_]+|@[A-Za-z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("#") && part.length > 1) {
      const tag = part.slice(1);
      return (
        <Link
          key={idx}
          href={`/hashtag/${encodeURIComponent(tag)}`}
          onClick={(e) => e.stopPropagation()}
          className="text-sphere-500 dark:text-sphere-400 font-semibold hover:underline"
        >
          {part}
        </Link>
      );
    }
    if (part.startsWith("@") && part.length > 1) {
      const handle = part.slice(1);
      return (
        <Link
          key={idx}
          href={`/profile/${encodeURIComponent(handle)}`}
          onClick={(e) => e.stopPropagation()}
          className="text-emerald-500 dark:text-emerald-400 font-semibold hover:underline"
        >
          {part}
        </Link>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const router = useRouter();
  const { currentUser, isAuthenticated } = useAuth();
  const { togglePostLike, togglePostBookmark, deletePost, updatePost, incrementPostCommentsCount } = useAppData();
  const { showToast } = useToast();

  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [reposted, setReposted] = useState(false);

  const isOwner = currentUser.username === post.author.username;

  useEffect(() => {
    if (!showComments || commentsLoaded) return;
    let active = true;
    setLoadingComments(true);
    fetchPostCommentsApi(post.id).then((items) => {
      if (!active) return;
      if (items) {
        setCommentsList(items);
      }
      setCommentsLoaded(true);
      setLoadingComments(false);
    });
    return () => {
      active = false;
    };
  }, [showComments, commentsLoaded, post.id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = commentInput.trim();
    if (!content) return;
    setCommentInput("");

    if (isAuthenticated) {
      const created = await createPostCommentApi(post.id, content);
      if (created) {
        setCommentsList((prev) => [...prev, created]);
        incrementPostCommentsCount(post.id);
        return;
      }
    }

    const localComment: Comment = {
      id: Date.now(),
      post: post.id,
      author: currentUser,
      content,
      created_at: new Date().toISOString(),
    };
    setCommentsList((prev) => [...prev, localComment]);
    incrementPostCommentsCount(post.id);
  };

  const handleSummarize = async () => {
    setShowMenu(false);
    setIsSummarizing(true);
    try {
      const res = await summarizeTextApi(post.content);
      setAiSummary(res.summary);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleCopyLink = () => {
    setShowMenu(false);
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
      showToast("Post link copied to clipboard!", "success");
    }
  };

  const handleDelete = async () => {
    setShowMenu(false);
    const ok = await deletePost(post.id);
    if (ok) {
      showToast("Post deleted.", "info");
    } else {
      showToast("Could not delete this post.", "error");
    }
  };

  const displayedCommentCount = Math.max(post.comments_count, commentsList.length);

  return (
    <article className="border-b border-slate-200 dark:border-white/5 bg-white/70 dark:bg-dark-900/30 hover:bg-slate-50/50 dark:hover:bg-dark-900/60 transition-colors p-4 md:p-5 relative">
      {/* Author Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3">
          <img
            src={post.author.profile_picture}
            alt={post.author.username}
            className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white hover:underline">
                {post.author.first_name} {post.author.last_name}
              </h4>
              {post.author.is_verified && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              )}
              {post.is_ai_generated && (
                <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-sphere-500/20 text-sphere-400">
                  <Sparkles className="w-2.5 h-2.5" />
                  AI
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>@{post.author.username}</span>
              <span>&bull;</span>
              <span>{formatRelativeTime(post.created_at)}</span>
              {post.location && (
                <>
                  <span>&bull;</span>
                  <span className="text-emerald-500">{post.location}</span>
                </>
              )}
            </div>
          </div>
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu((prev) => !prev)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"
            aria-label="Post options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 w-44 rounded-xl glass-panel border border-slate-200 dark:border-white/10 shadow-2xl z-30 overflow-hidden">
              <button
                type="button"
                onClick={handleSummarize}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-sphere-500 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Summarize with AI</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Post Link</span>
              </button>
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditText(post.content);
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Post</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Post</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Text Content or Inline Editor */}
      {isEditing ? (
        <div className="mb-3 space-y-2">
          <textarea
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full text-sm p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-sphere-500/50 focus:outline-none text-slate-900 dark:text-white resize-none"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              disabled={!editText.trim() || isSavingEdit}
              onClick={async () => {
                setIsSavingEdit(true);
                try {
                  const ok = await updatePost(post.id, { content: editText.trim() });
                  if (ok) {
                    setIsEditing(false);
                    showToast("Post updated!", "success");
                  }
                } finally {
                  setIsSavingEdit(false);
                }
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-sphere-600 text-white hover:bg-sphere-500 disabled:opacity-50"
            >
              {isSavingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Save</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => router.push(`/post/${post.id}`)}
          className="block group cursor-pointer"
        >
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-3 whitespace-pre-wrap group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
            {renderRichContent(post.content)}
          </p>
        </div>
      )}

      {/* AI Summary Callout */}
      {(isSummarizing || aiSummary) && (
        <div className="mb-3 p-3 rounded-xl bg-sphere-500/10 border border-sphere-500/25 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-sphere-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              AI Summary
            </span>
            {aiSummary && (
              <button
                onClick={() => setAiSummary(null)}
                className="text-[10px] text-slate-400 hover:text-white"
              >
                Hide
              </button>
            )}
          </div>
          {isSummarizing ? (
            <div className="flex items-center gap-2 text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Distilling key takeaway...</span>
            </div>
          ) : (
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{aiSummary}</p>
          )}
        </div>
      )}

      {/* Post Media */}
      {post.media_url &&
        (post.media_type === "video" || post.media_url.endsWith(".mp4") ? (
          <div className="block rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 mb-3 bg-dark-950">
            <video
              src={post.media_url}
              controls
              className="w-full max-h-[480px] object-cover"
            />
          </div>
        ) : (
          <Link
            href={`/post/${post.id}`}
            className="block rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 mb-3 bg-dark-950"
          >
            <img
              src={post.media_url}
              alt="Post media"
              className="w-full max-h-[480px] object-cover hover:scale-[1.01] transition-transform duration-300"
            />
          </Link>
        ))}

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-2 text-slate-500 dark:text-slate-400 text-xs">
        <button
          onClick={() => togglePostLike(post.id)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10 transition-colors ${
            post.has_liked ? "text-rose-500 font-bold" : "hover:text-rose-500"
          }`}
        >
          <Heart className={`w-4 h-4 ${post.has_liked ? "fill-rose-500 text-rose-500" : ""}`} />
          <span>{post.likes_count}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-sphere-500/10 hover:text-sphere-400 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{displayedCommentCount}</span>
        </button>

        <button
          onClick={() => {
            setReposted((r) => !r);
            showToast(reposted ? "Removed repost" : "Reposted to your followers!", "success");
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-emerald-500/10 transition-colors ${
            reposted ? "text-emerald-400 font-bold" : "hover:text-emerald-400"
          }`}
        >
          <Repeat2 className="w-4 h-4" />
          <span>{reposted ? "Reposted" : "Repost"}</span>
        </button>

        <button
          onClick={() => {
            togglePostBookmark(post.id);
            showToast(
              post.has_bookmarked ? "Removed from Saved" : "Saved to Bookmarks",
              "info"
            );
          }}
          className={`p-1.5 rounded-xl hover:bg-amber-500/10 transition-colors ${
            post.has_bookmarked ? "text-amber-400" : "hover:text-amber-400"
          }`}
          aria-label="Bookmark post"
        >
          <Bookmark className={`w-4 h-4 ${post.has_bookmarked ? "fill-amber-400" : ""}`} />
        </button>

        <button
          onClick={handleCopyLink}
          className="p-1.5 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-colors"
          aria-label="Share post"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5 space-y-3">
          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <img
              src={currentUser.profile_picture}
              alt="You"
              className="w-7 h-7 rounded-full object-cover"
            />
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-sphere-500 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="p-2 rounded-xl bg-sphere-600 text-white hover:bg-sphere-500 transition-colors disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {loadingComments ? (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading comments...</span>
            </div>
          ) : commentsList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-2">
              No comments yet — start the conversation!
            </p>
          ) : (
            <div className="space-y-2.5">
              {commentsList.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5 text-xs">
                  <Link href={`/profile/${c.author.username}`}>
                    <img
                      src={c.author.profile_picture}
                      alt={c.author.username}
                      className="w-6 h-6 rounded-full object-cover mt-0.5"
                    />
                  </Link>
                  <div className="flex-1 bg-slate-100 dark:bg-white/5 p-2.5 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <Link
                        href={`/profile/${c.author.username}`}
                        className="font-bold text-slate-900 dark:text-white hover:underline"
                      >
                        {c.author.first_name} {c.author.last_name}
                      </Link>
                      <span className="text-[10px] text-slate-500">
                        {formatRelativeTime(c.created_at)}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {c.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
