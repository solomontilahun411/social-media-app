"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Share2,
  CheckCircle2,
  Sparkles,
  Send,
  MoreHorizontal
} from "lucide-react";
import { Post } from "@/types";
import { useAuth } from "@/context/AuthContext";

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { currentUser } = useAuth();
  const [hasLiked, setHasLiked] = useState(post.has_liked || false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [hasBookmarked, setHasBookmarked] = useState(post.has_bookmarked || false);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [commentsList, setCommentsList] = useState([
    {
      id: 1,
      author: "Dr. Elena Vance",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
      content: "Insightful breakdown! The distributed architecture is rock solid.",
      time: "25m ago",
    },
  ]);

  const toggleLike = () => {
    if (hasLiked) {
      setHasLiked(false);
      setLikesCount((prev) => prev - 1);
    } else {
      setHasLiked(true);
      setLikesCount((prev) => prev + 1);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setCommentsList([
      ...commentsList,
      {
        id: Date.now(),
        author: `${currentUser.first_name} ${currentUser.last_name}`,
        avatar: currentUser.profile_picture,
        content: commentInput.trim(),
        time: "Just now",
      },
    ]);
    setCommentInput("");
  };

  return (
    <article className="border-b border-slate-200 dark:border-white/5 bg-white/70 dark:bg-dark-900/30 hover:bg-slate-50/50 dark:hover:bg-dark-900/60 transition-colors p-4 md:p-5">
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
              <span>{post.created_at}</span>
              {post.location && (
                <>
                  <span>&bull;</span>
                  <span className="text-emerald-500">{post.location}</span>
                </>
              )}
            </div>
          </div>
        </Link>
        <button className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Post Text Content */}
      <Link href={`/post/${post.id}`} className="block group">
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-3 whitespace-pre-wrap group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
          {post.content}
        </p>
      </Link>

      {/* Post Media (Image) */}
      {post.media_url && (
        <Link href={`/post/${post.id}`} className="block rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 mb-3 bg-dark-950">
          <img
            src={post.media_url}
            alt="Post media"
            className="w-full max-h-[480px] object-cover hover:scale-[1.01] transition-transform duration-300"
          />
        </Link>
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-2 text-slate-500 dark:text-slate-400 text-xs">
        {/* Like */}
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10 transition-colors ${
            hasLiked ? "text-rose-500 font-bold" : "hover:text-rose-500"
          }`}
        >
          <Heart className={`w-4 h-4 ${hasLiked ? "fill-rose-500 text-rose-500" : ""}`} />
          <span>{likesCount}</span>
        </button>

        {/* Comment */}
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-sphere-500/10 hover:text-sphere-400 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{commentsList.length}</span>
        </button>

        {/* Repost */}
        <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors">
          <Repeat2 className="w-4 h-4" />
          <span>Share</span>
        </button>

        {/* Bookmark */}
        <button
          onClick={() => setHasBookmarked(!hasBookmarked)}
          className={`p-1.5 rounded-xl hover:bg-amber-500/10 transition-colors ${
            hasBookmarked ? "text-amber-400" : "hover:text-amber-400"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${hasBookmarked ? "fill-amber-400" : ""}`} />
        </button>

        {/* Share */}
        <button className="p-1.5 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-colors">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5 space-y-3">
          {/* Add Comment Input */}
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
              className="p-2 rounded-xl bg-sphere-600 text-white hover:bg-sphere-500 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Comments List */}
          <div className="space-y-2.5">
            {commentsList.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5 text-xs">
                <img src={c.avatar} alt={c.author} className="w-6 h-6 rounded-full object-cover mt-0.5" />
                <div className="flex-1 bg-slate-100 dark:bg-white/5 p-2.5 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 dark:text-white">{c.author}</span>
                    <span className="text-[10px] text-slate-500">{c.time}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
