'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, MessageCircle, Share2, Bookmark, MoreHorizontal,
  ArrowLeft, Send, Smile, ThumbsUp, Repeat2, Eye,
  ExternalLink, Flag, Copy, Check, CheckCircle2, Sparkles
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { mockPosts, mockUsers } from '@/lib/mockData';

interface LocalComment {
  id: number;
  userId: number;
  content: string;
  timeAgo: string;
  likes: number;
  liked?: boolean;
}

const initialComments: LocalComment[] = [
  { id: 1, userId: 2, content: 'This is absolutely amazing! Love the architecture and attention to detail 🔥', timeAgo: '1h ago', likes: 24 },
  { id: 2, userId: 3, content: 'Great breakdown Solomon! Keep shipping 💯', timeAgo: '2h ago', likes: 12 },
  { id: 3, userId: 4, content: 'The future is now 🚀 AI + modern web is changing everything', timeAgo: '3h ago', likes: 8 },
  { id: 4, userId: 1, content: 'Thank you all! More updates coming soon.', timeAgo: '4h ago', likes: 5 },
];

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = Number(params.id);
  const post = mockPosts.find((p) => p.id === postId) || mockPosts[0];

  const [liked, setLiked] = useState(post?.has_liked || false);
  const [bookmarked, setBookmarked] = useState(post?.has_bookmarked || false);
  const [likeCount, setLikeCount] = useState(post?.likes_count || 0);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<LocalComment[]>(initialComments);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [followingAuthor, setFollowingAuthor] = useState(post?.author.is_following || false);

  if (!post) return null;

  const author = post.author;

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    const newComment: LocalComment = {
      id: Date.now(),
      userId: 1,
      content: comment.trim(),
      timeAgo: 'Just now',
      likes: 0,
    };
    setComments((prev) => [newComment, ...prev]);
    setComment('');
  };

  const toggleCommentLike = (id: number) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
          : c
      )
    );
  };

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <div className="px-4 py-5">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-5 group text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Feed</span>
        </motion.button>

        {/* Main Post Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10"
        >
          {/* Header */}
          <div className="p-5 flex items-start justify-between">
            <Link href={`/profile/${author.username}`} className="flex items-center gap-3 group">
              <img
                src={author.profile_picture}
                alt={author.username}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-sphere-500/30"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-bold text-slate-900 dark:text-white group-hover:text-sphere-500 transition-colors">
                    {author.first_name} {author.last_name}
                  </p>
                  {author.is_verified && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {post.is_ai_generated && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-sphere-500/20 text-sphere-400">
                      <Sparkles className="w-2.5 h-2.5" />
                      AI
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  @{author.username} &bull; {post.created_at}
                  {post.location && <span className="text-emerald-500"> &bull; {post.location}</span>}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2 relative">
              <button
                onClick={() => setFollowingAuthor(!followingAuthor)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition-all ${
                  followingAuthor
                    ? 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                    : 'bg-sphere-600 text-white hover:bg-sphere-500'
                }`}
              >
                {followingAuthor ? 'Following' : 'Follow'}
              </button>

              <button
                onClick={() => setShowOptions(!showOptions)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors"
              >
                <MoreHorizontal className="w-5 h-5 text-slate-400" />
              </button>

              <AnimatePresence>
                {showOptions && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    className="absolute right-0 top-10 w-44 glass-panel border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden z-20 shadow-xl"
                  >
                    <button
                      onClick={() => {
                        handleCopy();
                        setShowOptions(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </button>
                    <button
                      onClick={() => setShowOptions(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Report Post
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Content */}
          <div className="px-5 pb-4">
            <p className="text-slate-800 dark:text-slate-100 text-base leading-relaxed whitespace-pre-wrap">
              {post.content}
            </p>
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {post.hashtags.map((h) => (
                  <Link
                    key={h.id}
                    href={`/hashtag/${h.tag}`}
                    className="text-sphere-500 dark:text-sphere-400 text-xs font-semibold hover:underline"
                  >
                    #{h.tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Post Media */}
          {post.media_url && (
            <div className="mx-5 mb-4 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10">
              <img src={post.media_url} alt="Post media" className="w-full object-cover max-h-[460px]" />
            </div>
          )}

          {/* Stats Row */}
          <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                {post.views_count.toLocaleString()} views
              </span>
              <span>{post.comments_count + comments.length - initialComments.length} comments</span>
            </div>
            <span>{Math.floor(likeCount / 4)} shares</span>
          </div>

          {/* Action Bar */}
          <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleLike}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
                  liked ? 'bg-rose-500/15 text-rose-500 font-bold' : 'hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                <span className="text-xs font-medium">{likeCount}</span>
              </motion.button>

              <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-sky-500 transition-all">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs">{comments.length}</span>
              </button>

              <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-emerald-500 transition-all">
                <Repeat2 className="w-4 h-4" />
                <span className="text-xs">{Math.floor(likeCount / 6)}</span>
              </button>
            </div>

            <div className="flex items-center gap-1 relative">
              <button
                onClick={() => setShowShare(!showShare)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-sphere-500 transition-all"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {showShare && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 8 }}
                    className="absolute bottom-10 right-0 w-44 glass-panel border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden z-20 shadow-xl"
                  >
                    <button
                      onClick={handleCopy}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Link Copied!' : 'Copy Link'}
                    </button>
                    <button
                      onClick={() => setShowShare(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Share to Story
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={() => setBookmarked(!bookmarked)}
                className={`p-2 rounded-xl transition-all ${
                  bookmarked ? 'text-amber-500' : 'hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 hover:text-amber-500'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Comment Input */}
          <div className="px-5 py-4 border-t border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={mockUsers[0].profile_picture}
                alt="You"
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1 flex items-center gap-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full px-4 py-2">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                  placeholder="Write a comment..."
                  className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder-slate-500 text-xs outline-none"
                />
                <button className="text-slate-400 hover:text-sphere-500 transition-colors">
                  <Smile className="w-4 h-4" />
                </button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleComment}
                  disabled={!comment.trim()}
                  className="text-sphere-500 disabled:opacity-30 hover:text-sphere-400 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Comments List */}
        <div className="mt-5 space-y-3">
          <h3 className="text-slate-900 dark:text-white font-bold text-sm px-1">
            Comments ({comments.length})
          </h3>
          <AnimatePresence>
            {comments.map((c, i) => {
              const cUser = mockUsers.find((u) => u.id === c.userId) || mockUsers[i % mockUsers.length];
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/10"
                >
                  <div className="flex items-start gap-3">
                    <Link href={`/profile/${cUser.username}`}>
                      <img
                        src={cUser.profile_picture}
                        alt={cUser.username}
                        className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                      />
                    </Link>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          {cUser.first_name} {cUser.last_name}
                        </span>
                        <span className="text-slate-500 text-xs">@{cUser.username}</span>
                        <span className="text-slate-400 text-[11px] ml-auto">{c.timeAgo}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 text-xs mt-1 leading-relaxed">
                        {c.content}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <button
                          onClick={() => toggleCommentLike(c.id)}
                          className={`flex items-center gap-1 text-xs transition-colors ${
                            c.liked ? 'text-rose-500 font-semibold' : 'text-slate-500 hover:text-rose-500'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          {c.likes}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Related Posts */}
        <div className="mt-6 space-y-3">
          <h3 className="text-slate-900 dark:text-white font-bold text-sm px-1">More Posts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mockPosts
              .filter((p) => p.id !== post.id)
              .slice(0, 2)
              .map((relPost) => (
                <Link key={relPost.id} href={`/post/${relPost.id}`}>
                  <div className="glass-panel rounded-xl p-4 border border-slate-200 dark:border-white/10 hover:border-sphere-500/50 transition-all group cursor-pointer h-full">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={relPost.author.profile_picture}
                        alt={relPost.author.username}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {relPost.author.first_name}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-xs line-clamp-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                      {relPost.content}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {relPost.likes_count}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" /> {relPost.comments_count}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
