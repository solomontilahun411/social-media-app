import { Search, X } from 'lucide-react';
import type { Post } from '../types/social';
import { computePollResults, formatTimeRemaining } from '../utils/socialLogic';

interface RightRailProps {
  posts: Post[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenPost: (postId: string) => void;
  onNavigatePolls: () => void;
  onNavigateReposts: () => void;
}

export function RightRail({
  posts,
  searchQuery,
  onSearchChange,
  onOpenPost,
  onNavigatePolls,
  onNavigateReposts,
}: RightRailProps) {
  const activePolls = posts
    .filter((p) => p.mediaType === 'poll' && p.poll && !computePollResults(p.poll).isExpired)
    .slice(0, 3);

  const totalVotes = posts.reduce((acc, post) => {
    if (!post.poll) return acc;
    return acc + computePollResults(post.poll).uniqueVoters;
  }, 0);

  const totalReposts = posts.filter((p) => Boolean(p.repostOfId)).length;
  const totalQuotes = posts.filter((p) => Boolean(p.quoteOfId)).length;

  return (
    <aside className="hidden xl:flex flex-col gap-6 sticky top-0 h-screen w-[308px] shrink-0 px-5 py-6 border-l border-slate-200 dark:border-white/8 bg-white dark:bg-[#0a0d14] overflow-y-auto">
      <div className="relative">
        <label htmlFor="feed-search" className="sr-only">
          Search posts, polls, and users
        </label>
        <Search
          className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="feed-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search polls, @users"
          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111724] pl-9 pr-8 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500 dark:focus:border-violet-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <section aria-label="Feed activity summary" className="pt-1">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
          Feed activity
        </h2>
        <div className="grid grid-cols-3 gap-2 border-y border-slate-200 dark:border-white/8 py-3.5">
          <button
            type="button"
            onClick={onNavigatePolls}
            className="text-left group cursor-pointer"
          >
            <p className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
              {totalVotes}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {totalVotes === 1 ? 'Poll vote' : 'Poll votes'}
            </p>
          </button>
          <button
            type="button"
            onClick={onNavigateReposts}
            className="text-left group cursor-pointer"
          >
            <p className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {totalReposts}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {totalReposts === 1 ? 'Repost' : 'Reposts'}
            </p>
          </button>
          <button
            type="button"
            onClick={onNavigateReposts}
            className="text-left group cursor-pointer"
          >
            <p className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
              {totalQuotes}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {totalQuotes === 1 ? 'Quote' : 'Quotes'}
            </p>
          </button>
        </div>
      </section>

      <section aria-label="Open polls">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Open polls
          </h2>
          <button
            type="button"
            onClick={onNavigatePolls}
            className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            View all
          </button>
        </div>

        {activePolls.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            No open polls right now. Create one in the composer.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/8">
            {activePolls.map((post) => {
              const results = computePollResults(post.poll!);
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onOpenPost(post.id)}
                  className="w-full py-3 text-left group cursor-pointer first:pt-1"
                >
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-violet-700 dark:group-hover:text-violet-400 leading-snug line-clamp-2 transition-colors">
                    {post.poll!.question}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    @{post.authorUsername} · {results.uniqueVoters}{' '}
                    {results.uniqueVoters === 1 ? 'vote' : 'votes'} ·{' '}
                    {formatTimeRemaining(post.poll!.expiresAt, post.poll!.closedEarly)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </aside>
  );
}
