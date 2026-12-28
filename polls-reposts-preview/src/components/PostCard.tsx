import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Heart,
  ImageOff,
  MessageSquare,
  Quote,
  Repeat2,
  Trash2,
} from 'lucide-react';
import type { Post, User } from '../types/social';
import {
  formatRelativeTime,
  getQuoteCount,
  getRepostCount,
  hasUserReposted,
  resolveRootPost,
} from '../utils/socialLogic';
import { Avatar, VerifiedIcon } from './Avatar';
import { PollCard } from './PollCard';

interface PostCardProps {
  post: Post;
  allPosts: Post[];
  users: Record<string, User>;
  currentUsername: string;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleRepost: (postId: string) => void;
  onOpenQuote: (postId: string) => void;
  onOpenDetail: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onVote: (postId: string, optionIds: string[]) => void;
  onRetractVote: (postId: string) => void;
  onClosePoll: (postId: string) => void;
  onSelectAuthor: (username: string) => void;
}

export function PostCard({
  post,
  allPosts,
  users,
  currentUsername,
  onToggleLike,
  onToggleBookmark,
  onToggleRepost,
  onOpenQuote,
  onOpenDetail,
  onDeletePost,
  onVote,
  onRetractVote,
  onClosePoll,
  onSelectAuthor,
}: PostCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  // If this card is a pure repost wrapper, display the underlying original post
  // with a crisp attribution row above it.
  const isPureRepost = Boolean(post.repostOfId);
  const displayPost = isPureRepost
    ? resolveRootPost(allPosts, post.repostOfId!)
    : post;
  const reposter = isPureRepost ? users[post.authorUsername] : undefined;

  if (!displayPost) {
    return null;
  }

  const author = users[displayPost.authorUsername];
  const quotedPost = displayPost.quoteOfId
    ? allPosts.find((p) => p.id === displayPost.quoteOfId)
    : undefined;
  const quotedAuthor = quotedPost ? users[quotedPost.authorUsername] : undefined;

  const isLiked = displayPost.likedBy.includes(currentUsername);
  const isBookmarked = displayPost.bookmarkedBy.includes(currentUsername);
  const repostCount = getRepostCount(allPosts, displayPost.id);
  const quoteCount = getQuoteCount(allPosts, displayPost.id);
  const totalShares = repostCount + quoteCount;
  const userHasReposted = hasUserReposted(allPosts, displayPost.id, currentUsername);
  const isOwner = displayPost.authorUsername === currentUsername;

  return (
    <article
      className="border-b border-slate-200 dark:border-white/8 px-4 sm:px-6 py-4 bg-white dark:bg-[#0e131e] transition-colors hover:bg-slate-50/70 dark:hover:bg-[#111724]"
      data-testid={`post-card-${post.id}`}
    >
      {isPureRepost && (
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-11">
          <Repeat2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onSelectAuthor(post.authorUsername)}
            className="font-medium hover:text-slate-900 dark:hover:text-slate-100 hover:underline cursor-pointer"
          >
            {reposter?.displayName ?? post.authorUsername}
          </button>
          <span>reposted</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatRelativeTime(post.createdAt)}</span>
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onSelectAuthor(displayPost.authorUsername)}
          aria-label={`View ${author?.displayName ?? displayPost.authorUsername}'s profile`}
          className="shrink-0 self-start rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
        >
          <Avatar user={author} fallbackName={displayPost.authorUsername} size="md" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0 text-sm">
              <button
                type="button"
                onClick={() => onSelectAuthor(displayPost.authorUsername)}
                className="font-display font-semibold text-slate-900 dark:text-slate-100 hover:underline cursor-pointer truncate max-w-[200px]"
              >
                {author?.displayName ?? displayPost.authorUsername}
              </button>
              <VerifiedIcon show={Boolean(author?.isVerified)} />
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                @{displayPost.authorUsername}
              </span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenDetail(displayPost.id)}
                className="text-slate-500 dark:text-slate-400 hover:underline tabular-nums cursor-pointer whitespace-nowrap"
              >
                {formatRelativeTime(displayPost.createdAt)}
              </button>
            </div>

            {isOwner && !isPureRepost && (
              <button
                type="button"
                onClick={() => onDeletePost(displayPost.id)}
                aria-label={`Delete post by ${author?.displayName ?? displayPost.authorUsername}`}
                className="p-1.5 -mr-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/6 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {displayPost.content && (
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words max-w-[65ch]">
              {displayPost.content}
            </p>
          )}

          {displayPost.mediaType === 'image' && displayPost.mediaUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-900">
              {imgFailed ? (
                <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-slate-500 dark:text-slate-400">
                  <ImageOff className="h-6 w-6" aria-hidden="true" />
                  <span className="text-xs">{displayPost.mediaAlt ?? 'Image unavailable'}</span>
                </div>
              ) : (
                <img
                  src={displayPost.mediaUrl}
                  alt={displayPost.mediaAlt ?? 'Post attachment'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full max-h-[380px] object-cover block"
                />
              )}
            </div>
          )}

          {displayPost.mediaType === 'poll' && displayPost.poll && (
            <PollCard
              post={displayPost}
              currentUsername={currentUsername}
              onVote={onVote}
              onRetractVote={onRetractVote}
              onClosePoll={onClosePoll}
            />
          )}

          {displayPost.quoteOfId && (
            <div className="mt-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.025] p-3.5">
              {quotedPost ? (
                <button
                  type="button"
                  onClick={() => onOpenDetail(quotedPost.id)}
                  className="w-full text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-2 text-xs mb-1.5">
                    <Avatar
                      user={quotedAuthor}
                      fallbackName={quotedPost.authorUsername}
                      size="xs"
                    />
                    <span className="font-semibold text-slate-900 dark:text-slate-100 group-hover:underline truncate">
                      {quotedAuthor?.displayName ?? quotedPost.authorUsername}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      @{quotedPost.authorUsername}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {formatRelativeTime(quotedPost.createdAt)}
                    </span>
                  </div>
                  {quotedPost.content && (
                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {quotedPost.content}
                    </p>
                  )}
                  {quotedPost.poll && (
                    <p className="mt-1.5 text-xs text-violet-700 dark:text-violet-400 font-medium">
                      Poll: {quotedPost.poll.question}
                    </p>
                  )}
                  {quotedPost.mediaType === 'image' && quotedPost.mediaUrl && (
                    <img
                      src={quotedPost.mediaUrl}
                      alt={quotedPost.mediaAlt ?? 'Quoted post media'}
                      referrerPolicy="no-referrer"
                      className="mt-2.5 h-36 w-full object-cover rounded-lg"
                    />
                  )}
                </button>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                  Original post is no longer available.
                </p>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 max-w-[460px]">
            <button
              type="button"
              onClick={() => onOpenDetail(displayPost.id)}
              aria-label={`Comment on post (${displayPost.comments.length})`}
              className="inline-flex items-center gap-1.5 py-1.5 px-2 -ml-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 hover:bg-violet-500/8 transition-colors cursor-pointer tabular-nums min-h-[36px]"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>{displayPost.comments.length}</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={
                  userHasReposted
                    ? `Repost options, already reposted (${totalShares})`
                    : `Repost or quote post (${totalShares})`
                }
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums min-h-[36px] whitespace-nowrap ${
                  userHasReposted
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-500/8'
                }`}
              >
                <Repeat2 className="h-4 w-4" aria-hidden="true" />
                <span>{userHasReposted ? 'Reposted' : 'Repost'}</span>
                {totalShares > 0 && <span>{totalShares}</span>}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-1.5 z-30 w-44 rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#141a28] shadow-lg py-1 animate-fade-up"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleRepost(displayPost.id);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/8 transition-colors cursor-pointer"
                  >
                    <Repeat2
                      className={`h-4 w-4 ${userHasReposted ? 'text-emerald-600 dark:text-emerald-400' : ''}`}
                      aria-hidden="true"
                    />
                    {userHasReposted ? 'Undo repost' : 'Repost'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenQuote(displayPost.id);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/8 transition-colors cursor-pointer"
                  >
                    <Quote className="h-4 w-4" aria-hidden="true" />
                    Quote post
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-pressed={isLiked}
              aria-label={
                isLiked
                  ? `Unlike post (${displayPost.likedBy.length})`
                  : `Like post (${displayPost.likedBy.length})`
              }
              onClick={() => onToggleLike(displayPost.id)}
              className={`inline-flex items-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums min-h-[36px] ${
                isLiked
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/8'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{displayPost.likedBy.length}</span>
            </button>

            <button
              type="button"
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
              onClick={() => onToggleBookmark(displayPost.id)}
              className={`inline-flex items-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[36px] ${
                isBookmarked
                  ? 'text-violet-700 dark:text-violet-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 hover:bg-violet-500/8'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span className="sr-only">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
