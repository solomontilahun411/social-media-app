import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Moon, Search, Sun } from 'lucide-react';
import type {
  CreatePollInput,
  FeedFilter,
  NavView,
  Post,
  ProfileTab,
} from './types/social';
import { CURRENT_USERNAME, SEED_USERS, createSeedPosts } from './data/seedData';
import {
  MAX_POST_LENGTH,
  castPollVote,
  closePollEarly,
  createPollPost,
  createQuotePost,
  deletePostById,
  filterFeedPosts,
  resolveRootPost,
  retractPollVote,
  toggleRepost,
} from './utils/socialLogic';
import { Sidebar } from './components/Sidebar';
import { RightRail } from './components/RightRail';
import { Composer } from './components/Composer';
import { PostCard } from './components/PostCard';
import { QuoteModal } from './components/QuoteModal';
import { PostDetailModal } from './components/PostDetailModal';
import { ProfileHeader } from './components/ProfileView';

const STORAGE_KEY_POSTS = 'socialsphere_posts_v1';
const STORAGE_KEY_THEME = 'socialsphere_theme_v1';

const FEED_FILTERS: Array<{ id: FeedFilter; label: string }> = [
  { id: 'for_you', label: 'For you' },
  { id: 'polls', label: 'Polls' },
  { id: 'reposts_quotes', label: 'Reposts & Quotes' },
];

function loadInitialPosts(): Post[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_POSTS);
    if (!raw) return createSeedPosts();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as Post[];
  } catch {
    // Fall back to fresh seed data if storage is unreadable
  }
  return createSeedPosts();
}

function loadInitialTheme(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_THEME);
    if (stored === 'light') return false;
    if (stored === 'dark') return true;
  } catch {
    // Ignore storage read errors
  }
  return true;
}

export default function App() {
  const [posts, setPosts] = useState<Post[]>(loadInitialPosts);
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [activeView, setActiveView] = useState<NavView>('home');
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('for_you');
  const [profileUsername, setProfileUsername] = useState<string>(CURRENT_USERNAME);
  const [profileTab, setProfileTab] = useState<ProfileTab>('posts');
  const [searchQuery, setSearchQuery] = useState('');
  const [quoteTargetId, setQuoteTargetId] = useState<string | null>(null);
  const [detailTargetId, setDetailTargetId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [composerKey, setComposerKey] = useState(0);
  const [composerInitialMode, setComposerInitialMode] = useState<'post' | 'poll'>('post');

  const currentUser = SEED_USERS[CURRENT_USERNAME];

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage write errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors
    }
  }, [posts]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const savedCount = useMemo(
    () =>
      posts.filter((p) => !p.repostOfId && p.bookmarkedBy.includes(CURRENT_USERNAME))
        .length,
    [posts],
  );

  const visiblePosts = useMemo(
    () =>
      filterFeedPosts({
        posts,
        view: activeView,
        feedFilter,
        searchQuery,
        currentUsername: CURRENT_USERNAME,
        profileUsername,
        profileTab,
        authorLookup: SEED_USERS,
      }),
    [posts, activeView, feedFilter, searchQuery, profileUsername, profileTab],
  );

  const handleSelectView = (view: NavView) => {
    setActiveView(view);
    if (view === 'profile') {
      setProfileUsername(CURRENT_USERNAME);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAuthor = (username: string) => {
    if (!SEED_USERS[username]) return;
    setProfileUsername(username);
    setProfileTab('posts');
    setActiveView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFocusComposer = () => {
    setActiveView('home');
    setFeedFilter('for_you');
    setComposerInitialMode('post');
    setComposerKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById('composer-content')?.focus();
    }, 60);
  };

  const handleCreateTextPost = (rawContent: string): string | null => {
    const content = rawContent.trim();
    if (!content) return 'Write something before publishing.';
    if (content.length > MAX_POST_LENGTH) {
      return `Post must be ${MAX_POST_LENGTH} characters or fewer.`;
    }
    const nowMs = Date.now();
    const newPost: Post = {
      id: `post-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      authorUsername: CURRENT_USERNAME,
      content,
      mediaType: 'text',
      createdAt: new Date(nowMs).toISOString(),
      likedBy: [],
      bookmarkedBy: [],
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    showToast('Post published.');
    return null;
  };

  const handleCreatePollPost = (input: CreatePollInput): string | null => {
    const result = createPollPost(input, CURRENT_USERNAME);
    if (!result.ok || !result.value) {
      return result.error ?? 'Could not create poll.';
    }
    setPosts((prev) => [result.value!, ...prev]);
    showToast('Poll published.');
    return null;
  };

  const handleVote = (postId: string, optionIds: string[]) => {
    let errorMsg: string | null = null;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const result = castPollVote(post, optionIds, CURRENT_USERNAME);
        if (!result.ok || !result.value) {
          errorMsg = result.error ?? 'Unable to record vote.';
          return post;
        }
        return result.value;
      }),
    );
    showToast(errorMsg ?? 'Vote recorded.');
  };

  const handleRetractVote = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? retractPollVote(post, CURRENT_USERNAME) : post,
      ),
    );
    showToast('Vote removed.');
  };

  const handleClosePoll = (postId: string) => {
    let closed = false;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const result = closePollEarly(post, CURRENT_USERNAME);
        if (!result.ok || !result.value) return post;
        closed = true;
        return result.value;
      }),
    );
    if (closed) showToast('Poll closed.');
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const liked = post.likedBy.includes(CURRENT_USERNAME);
        return {
          ...post,
          likedBy: liked
            ? post.likedBy.filter((u) => u !== CURRENT_USERNAME)
            : [...post.likedBy, CURRENT_USERNAME],
        };
      }),
    );
  };

  const handleToggleBookmark = (postId: string) => {
    let savedNow = false;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const bookmarked = post.bookmarkedBy.includes(CURRENT_USERNAME);
        savedNow = !bookmarked;
        return {
          ...post,
          bookmarkedBy: bookmarked
            ? post.bookmarkedBy.filter((u) => u !== CURRENT_USERNAME)
            : [...post.bookmarkedBy, CURRENT_USERNAME],
        };
      }),
    );
    showToast(savedNow ? 'Saved to bookmarks.' : 'Removed from bookmarks.');
  };

  const handleToggleRepost = (postId: string) => {
    setPosts((prev) => {
      const result = toggleRepost(prev, postId, CURRENT_USERNAME);
      showToast(result.didRepost ? 'Reposted to your profile.' : 'Repost removed.');
      return result.posts;
    });
  };

  const handleSubmitQuote = (originalPostId: string, commentary: string): string | null => {
    const result = createQuotePost(posts, originalPostId, CURRENT_USERNAME, commentary);
    if (!result.ok || !result.value) {
      return result.error ?? 'Could not publish quote.';
    }
    setPosts(result.value);
    showToast('Quote post published.');
    return null;
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => deletePostById(prev, postId, CURRENT_USERNAME));
    if (detailTargetId === postId) setDetailTargetId(null);
    showToast('Post deleted.');
  };

  const handleAddComment = (postId: string, rawContent: string): string | null => {
    const content = rawContent.trim();
    if (!content) return 'Write a reply before submitting.';
    const comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorUsername: CURRENT_USERNAME,
      content,
      createdAt: new Date().toISOString(),
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, comment] }
          : post,
      ),
    );
    showToast('Reply added.');
    return null;
  };

  const handleResetDemo = () => {
    const fresh = createSeedPosts();
    setPosts(fresh);
    setSearchQuery('');
    showToast('Feed reset to default posts.');
  };

  const quoteTargetPost = quoteTargetId ? resolveRootPost(posts, quoteTargetId) : undefined;
  const detailTargetPost = detailTargetId ? resolveRootPost(posts, detailTargetId) : undefined;
  const profileUser = SEED_USERS[profileUsername] ?? currentUser;

  const headerTitle =
    activeView === 'home'
      ? 'Home'
      : activeView === 'polls'
        ? 'Polls'
        : activeView === 'reposts'
          ? 'Reposts & Quotes'
          : activeView === 'saved'
            ? 'Saved'
            : profileUser.displayName;

  return (
    <div className="min-h-screen bg-[#f6f7fa] dark:bg-[#0a0d14] text-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-[1260px] flex min-h-screen">
        <Sidebar
          currentUser={currentUser}
          activeView={activeView}
          isDark={isDark}
          savedCount={savedCount}
          onSelectView={handleSelectView}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onFocusComposer={handleFocusComposer}
        />

        <main className="flex-1 min-w-0 max-w-[680px] mx-auto w-full border-x border-slate-200 dark:border-white/8 bg-white dark:bg-[#0e131e] pb-20 md:pb-8">
          <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-white/8 bg-white/92 dark:bg-[#0e131e]/92 backdrop-blur-md">
            <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {activeView === 'profile' && (
                  <button
                    type="button"
                    onClick={() => handleSelectView('home')}
                    aria-label="Back to home feed"
                    className="p-1.5 -ml-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {headerTitle}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8 cursor-pointer shrink-0"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            {activeView === 'home' && (
              <div
                className="flex items-center gap-1 px-4 sm:px-6 border-t border-slate-100 dark:border-white/6 overflow-x-auto"
                role="tablist"
                aria-label="Feed filter"
              >
                {FEED_FILTERS.map((tab) => {
                  const isActive = feedFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setFeedFilter(tab.id)}
                      className={`relative px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-slate-900 dark:text-white font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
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
            )}
          </header>

          {/* Compact Search Bar on screens below xl */}
          <div className="xl:hidden px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-white/8">
            <div className="relative">
              <label htmlFor="mobile-search" className="sr-only">
                Search posts, polls, and users
              </label>
              <Search
                className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="mobile-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search polls, quotes, @users"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111724] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {activeView === 'profile' && (
            <ProfileHeader
              user={profileUser}
              allPosts={posts}
              isCurrentUser={profileUser.username === CURRENT_USERNAME}
              activeTab={profileTab}
              onSelectTab={setProfileTab}
              onResetDemo={handleResetDemo}
            />
          )}

          {(activeView === 'home' || activeView === 'polls') && (
            <Composer
              key={`${activeView}-${composerKey}`}
              currentUser={currentUser}
              initialMode={activeView === 'polls' ? 'poll' : composerInitialMode}
              onCreateTextPost={handleCreateTextPost}
              onCreatePollPost={handleCreatePollPost}
            />
          )}

          <div aria-live="polite" className="divide-y-0">
            {visiblePosts.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {searchQuery.trim()
                    ? 'No matching posts found'
                    : activeView === 'saved'
                      ? 'No saved posts yet'
                      : activeView === 'profile' && profileTab === 'reposts_quotes'
                        ? 'No reposts or quotes yet'
                        : 'Nothing here yet'}
                </p>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {searchQuery.trim()
                    ? 'Try a different keyword, poll question, or @username.'
                    : activeView === 'saved'
                      ? 'Bookmark any post or poll to keep it handy here.'
                      : 'Publish a poll or repost a conversation from the feed to see it appear here.'}
                </p>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-4 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              visiblePosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  allPosts={posts}
                  users={SEED_USERS}
                  currentUsername={CURRENT_USERNAME}
                  onToggleLike={handleToggleLike}
                  onToggleBookmark={handleToggleBookmark}
                  onToggleRepost={handleToggleRepost}
                  onOpenQuote={setQuoteTargetId}
                  onOpenDetail={setDetailTargetId}
                  onDeletePost={handleDeletePost}
                  onVote={handleVote}
                  onRetractVote={handleRetractVote}
                  onClosePoll={handleClosePoll}
                  onSelectAuthor={handleSelectAuthor}
                />
              ))
            )}
          </div>
        </main>

        <RightRail
          posts={posts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenPost={setDetailTargetId}
          onNavigatePolls={() => handleSelectView('polls')}
          onNavigateReposts={() => handleSelectView('reposts')}
        />
      </div>

      {quoteTargetPost && (
        <QuoteModal
          originalPost={quoteTargetPost}
          originalAuthor={SEED_USERS[quoteTargetPost.authorUsername]}
          currentUser={currentUser}
          onClose={() => setQuoteTargetId(null)}
          onSubmit={handleSubmitQuote}
        />
      )}

      {detailTargetPost && (
        <PostDetailModal
          post={detailTargetPost}
          allPosts={posts}
          users={SEED_USERS}
          currentUser={currentUser}
          onClose={() => setDetailTargetId(null)}
          onAddComment={handleAddComment}
          onVote={handleVote}
          onRetractVote={handleRetractVote}
          onClosePoll={handleClosePoll}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-lg whitespace-nowrap animate-fade-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
