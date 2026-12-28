import { useEffect, useState } from 'react';
import { Repeat2, X } from 'lucide-react';
import type { Post, User } from '../types/social';
import {
  formatRelativeTime,
  getQuoteCount,
  getRepostCount,
  getRepostersForPost,
} from '../utils/socialLogic';
import { Avatar, VerifiedIcon } from './Avatar';
import { PollCard } from './PollCard';

interface PostDetailModalProps {
  post: Post;
  allPosts: Post[];
  users: Record<string, User>;
  currentUser: User;
  onClose: () => void;
  onAddComment: (postId: string, content: string) => string | null;
  onVote: (postId: string, optionIds: string[]) => void;
  onRetractVote: (postId: string) => void;
  onClosePoll: (postId: string) => void;
}

export function PostDetailModal({
  post,
  allPosts,
  users,
  currentUser,
  onClose,
  onAddComment,
  onVote,
  onRetractVote,
  onClosePoll,
}: PostDetailModalProps) {
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const author = users[post.authorUsername];
  const reposters = getRepostersForPost(allPosts, post.id);
  const repostCount = getRepostCount(allPosts, post.id);
  const quoteCount = getQuoteCount(allPosts, post.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onAddComment(post.id, replyText);
    if (err) {
      setError(err);
      return;
    }
    setReplyText('');
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#101624] shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-white/8 shrink-0">
          <h2 id="detail-modal-title" className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Post thread
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post thread"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/8 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 flex-1">
          <div className="flex items-center gap-3">
            <Avatar user={author} fallbackName={post.authorUsername} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm">
                <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {author?.displayName ?? post.authorUsername}
                </span>
                <VerifiedIcon show={Boolean(author?.isVerified)} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                @{post.authorUsername} · {formatRelativeTime(post.createdAt)}
              </p>
            </div>
          </div>

          {post.content && (
            <p className="mt-3 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {post.content}
            </p>
          )}

          {post.mediaType === 'image' && post.mediaUrl && (
            <img
              src={post.mediaUrl}
              alt={post.mediaAlt ?? 'Post media'}
              referrerPolicy="no-referrer"
              className="mt-3 w-full max-h-[300px] object-cover rounded-xl border border-slate-200 dark:border-white/10"
            />
          )}

          {post.mediaType === 'poll' && post.poll && (
            <PollCard
              post={post}
              currentUsername={currentUser.username}
              onVote={onVote}
              onRetractVote={onRetractVote}
              onClosePoll={onClosePoll}
            />
          )}

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-slate-100">{repostCount}</strong>{' '}
              {repostCount === 1 ? 'repost' : 'reposts'}
            </span>
            <span>
              <strong className="text-slate-900 dark:text-slate-100">{quoteCount}</strong>{' '}
              {quoteCount === 1 ? 'quote' : 'quotes'}
            </span>
            <span>
              <strong className="text-slate-900 dark:text-slate-100">{post.likedBy.length}</strong>{' '}
              {post.likedBy.length === 1 ? 'like' : 'likes'}
            </span>
            <span>
              <strong className="text-slate-900 dark:text-slate-100">{post.comments.length}</strong>{' '}
              {post.comments.length === 1 ? 'reply' : 'replies'}
            </span>
          </div>

          {reposters.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Repeat2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Reposted by {reposters.map((u) => `@${u}`).join(', ')}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 pt-4 border-t border-slate-200 dark:border-white/8 flex gap-2.5">
            <Avatar user={currentUser} size="sm" />
            <div className="flex-1 min-w-0">
              <label htmlFor="reply-input" className="sr-only">
                Write a reply
              </label>
              <input
                id="reply-input"
                type="text"
                value={replyText}
                onChange={(e) => {
                  setReplyText(e.target.value);
                  setError(null);
                }}
                placeholder="Write a reply..."
                className="w-full rounded-lg border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-[#131926] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
              />
              {error && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {error}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2 h-[38px] rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Reply
            </button>
          </form>

          <div className="mt-5 space-y-4">
            {post.comments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                No replies yet. Start the conversation above.
              </p>
            ) : (
              post.comments.map((comment) => {
                const cAuthor = users[comment.authorUsername];
                return (
                  <div key={comment.id} className="flex gap-2.5">
                    <Avatar user={cAuthor} fallbackName={comment.authorUsername} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {cAuthor?.displayName ?? comment.authorUsername}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          @{comment.authorUsername}
                        </span>
                        <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
