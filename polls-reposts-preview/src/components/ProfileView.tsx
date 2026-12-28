import { MapPin, RotateCcw } from 'lucide-react';
import type { Post, ProfileTab, User } from '../types/social';
import { Avatar, VerifiedIcon } from './Avatar';

interface ProfileHeaderProps {
  user: User;
  allPosts: Post[];
  isCurrentUser: boolean;
  activeTab: ProfileTab;
  onSelectTab: (tab: ProfileTab) => void;
  onResetDemo: () => void;
}

const TABS: Array<{ id: ProfileTab; label: string }> = [
  { id: 'posts', label: 'Posts' },
  { id: 'polls', label: 'Polls' },
  { id: 'reposts_quotes', label: 'Reposts & Quotes' },
  { id: 'likes', label: 'Likes' },
];

export function ProfileHeader({
  user,
  allPosts,
  isCurrentUser,
  activeTab,
  onSelectTab,
  onResetDemo,
}: ProfileHeaderProps) {
  const postsCount = allPosts.filter(
    (p) => p.authorUsername === user.username && !p.repostOfId && !p.quoteOfId,
  ).length;
  const pollsCount = allPosts.filter(
    (p) => p.authorUsername === user.username && p.mediaType === 'poll' && p.poll,
  ).length;
  const repostsQuotesCount = allPosts.filter(
    (p) => p.authorUsername === user.username && Boolean(p.repostOfId || p.quoteOfId),
  ).length;
  const likesCount = allPosts.filter(
    (p) => !p.repostOfId && p.likedBy.includes(user.username),
  ).length;

  const counts: Record<ProfileTab, number> = {
    posts: postsCount,
    polls: pollsCount,
    reposts_quotes: repostsQuotesCount,
    likes: likesCount,
  };

  return (
    <section className="border-b border-slate-200 dark:border-white/8 bg-white dark:bg-[#0e131e]">
      <div className="px-4 sm:px-6 pt-6 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar user={user} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white truncate">
                  {user.displayName}
                </h2>
                <VerifiedIcon show={user.isVerified} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
          </div>

          {isCurrentUser && (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/12 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/6 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset feed
            </button>
          )}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-[60ch]">
          {user.bio}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {user.location}
          </span>
          <span>
            <strong className="text-slate-900 dark:text-slate-100">
              {user.followingCount.toLocaleString()}
            </strong>{' '}
            following
          </span>
          <span>
            <strong className="text-slate-900 dark:text-slate-100">
              {user.followersCount.toLocaleString()}
            </strong>{' '}
            followers
          </span>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Profile sections"
        className="flex items-center gap-1 overflow-x-auto px-4 sm:px-6 border-t border-slate-100 dark:border-white/6"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={`relative px-3 py-3 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className="ml-1.5 font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                {counts[tab.id]}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-violet-600 dark:bg-violet-400"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
