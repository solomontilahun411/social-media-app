import type {
  CreatePollInput,
  FeedFilter,
  NavView,
  Poll,
  PollOption,
  PollResults,
  Post,
  ProfileTab,
  ValidationResult,
} from '../types/social';

export const POLL_DURATION_OPTIONS = [
  { label: '1 hour', hours: 1 },
  { label: '6 hours', hours: 6 },
  { label: '1 day', hours: 24 },
  { label: '3 days', hours: 72 },
  { label: '7 days', hours: 168 },
] as const;

export const MAX_POLL_OPTIONS = 6;
export const MIN_POLL_OPTIONS = 2;
export const MAX_POST_LENGTH = 500;
export const MAX_OPTION_LENGTH = 80;

/**
 * Resolve a post reference down to its root original post so reposts of reposts
 * never create empty nested wrappers.
 */
export function resolveRootPost(posts: Post[], postId: string): Post | undefined {
  const byId = new Map(posts.map((p) => [p.id, p]));
  let current = byId.get(postId);
  const visited = new Set<string>();
  while (current?.repostOfId && !visited.has(current.id)) {
    visited.add(current.id);
    current = byId.get(current.repostOfId);
  }
  return current;
}

/**
 * Compute unique voter count, percentages, winner IDs, and expiration state for a poll.
 */
export function computePollResults(poll: Poll, nowMs: number = Date.now()): PollResults {
  const expiresMs = Date.parse(poll.expiresAt);
  const isClosedEarly = Boolean(poll.closedEarly);
  const isExpired = isClosedEarly || (Number.isFinite(expiresMs) && nowMs >= expiresMs);

  const uniqueVoterSet = new Set<string>();
  let totalSelections = 0;

  for (const opt of poll.options) {
    totalSelections += opt.voters.length;
    for (const voter of opt.voters) {
      uniqueVoterSet.add(voter);
    }
  }

  const denominator = poll.allowMultiple ? uniqueVoterSet.size : totalSelections;
  const maxVotes = poll.options.reduce((max, opt) => Math.max(max, opt.voters.length), 0);

  // Calculate rounded percentages; for single-choice polls with votes, adjust the largest
  // remainder so values sum cleanly to 100%.
  let percentages: number[];
  if (denominator === 0) {
    percentages = poll.options.map(() => 0);
  } else if (poll.allowMultiple) {
    percentages = poll.options.map((opt) => Math.round((opt.voters.length / denominator) * 100));
  } else {
    const raw = poll.options.map((opt) => (opt.voters.length / denominator) * 100);
    const floored = raw.map((v) => Math.floor(v));
    let remainder = 100 - floored.reduce((acc, v) => acc + v, 0);
    const order = raw
      .map((v, idx) => ({ idx, frac: v - Math.floor(v) }))
      .sort((a, b) => b.frac - a.frac);
    for (let i = 0; i < order.length && remainder > 0; i += 1) {
      floored[order[i].idx] += 1;
      remainder -= 1;
    }
    percentages = floored;
  }

  const winnerIds =
    maxVotes > 0
      ? poll.options.filter((opt) => opt.voters.length === maxVotes).map((opt) => opt.id)
      : [];

  return {
    totalSelections,
    uniqueVoters: uniqueVoterSet.size,
    isExpired,
    isClosedEarly,
    winnerIds,
    options: poll.options.map((opt, idx) => ({
      id: opt.id,
      text: opt.text,
      votes: opt.voters.length,
      percentage: percentages[idx],
      isWinner: maxVotes > 0 && opt.voters.length === maxVotes,
      voters: opt.voters,
    })),
  };
}

export function getUserSelectedOptionIds(poll: Poll, username: string): string[] {
  return poll.options.filter((opt) => opt.voters.includes(username)).map((opt) => opt.id);
}

/**
 * Validate and build a new poll post object.
 */
export function createPollPost(
  input: CreatePollInput,
  authorUsername: string,
  nowMs: number = Date.now(),
  idFactory: () => string = () => `post-${nowMs}-${Math.random().toString(36).slice(2, 8)}`,
): ValidationResult<Post> {
  const question = input.question.trim();
  const content = (input.content ?? '').trim();

  if (!question) {
    return { ok: false, error: 'Please enter a poll question.' };
  }
  if (question.length > MAX_POST_LENGTH) {
    return { ok: false, error: `Poll question must be ${MAX_POST_LENGTH} characters or fewer.` };
  }
  if (content.length > MAX_POST_LENGTH) {
    return { ok: false, error: `Post text must be ${MAX_POST_LENGTH} characters or fewer.` };
  }

  const cleanedOptions = input.options.map((o) => o.trim()).filter(Boolean);
  if (cleanedOptions.length < MIN_POLL_OPTIONS) {
    return { ok: false, error: `Add at least ${MIN_POLL_OPTIONS} poll options.` };
  }
  if (cleanedOptions.length > MAX_POLL_OPTIONS) {
    return { ok: false, error: `A poll can have at most ${MAX_POLL_OPTIONS} options.` };
  }

  const tooLong = cleanedOptions.find((o) => o.length > MAX_OPTION_LENGTH);
  if (tooLong) {
    return { ok: false, error: `Each option must be ${MAX_OPTION_LENGTH} characters or fewer.` };
  }

  const seen = new Set<string>();
  for (const opt of cleanedOptions) {
    const key = opt.toLowerCase();
    if (seen.has(key)) {
      return { ok: false, error: 'Poll options must be unique.' };
    }
    seen.add(key);
  }

  const durationHours = Number(input.durationHours);
  if (!Number.isFinite(durationHours) || durationHours <= 0) {
    return { ok: false, error: 'Choose a valid poll duration.' };
  }

  const options: PollOption[] = cleanedOptions.map((text, idx) => ({
    id: `opt-${idx + 1}`,
    text,
    voters: [],
  }));

  const post: Post = {
    id: idFactory(),
    authorUsername,
    content,
    mediaType: 'poll',
    poll: {
      question,
      options,
      allowMultiple: Boolean(input.allowMultiple),
      expiresAt: new Date(nowMs + durationHours * 3600 * 1000).toISOString(),
    },
    createdAt: new Date(nowMs).toISOString(),
    likedBy: [],
    bookmarkedBy: [],
    comments: [],
  };

  return { ok: true, value: post };
}

/**
 * Cast or change a vote on a poll post. Returns a new Post instance on success.
 */
export function castPollVote(
  post: Post,
  optionIds: string[],
  voterUsername: string,
  nowMs: number = Date.now(),
): ValidationResult<Post> {
  if (!post.poll) {
    return { ok: false, error: 'This post does not contain a poll.' };
  }
  const results = computePollResults(post.poll, nowMs);
  if (results.isExpired) {
    return { ok: false, error: 'This poll has ended and no longer accepts votes.' };
  }

  const validOptionIds = new Set(post.poll.options.map((o) => o.id));
  const uniqueSelected = Array.from(new Set(optionIds)).filter((id) => validOptionIds.has(id));

  if (uniqueSelected.length === 0) {
    return { ok: false, error: 'Select at least one option to vote.' };
  }
  if (!post.poll.allowMultiple && uniqueSelected.length > 1) {
    return { ok: false, error: 'This poll only allows selecting one option.' };
  }

  const selectedSet = new Set(uniqueSelected);
  const nextOptions = post.poll.options.map((opt) => {
    const withoutVoter = opt.voters.filter((u) => u !== voterUsername);
    return {
      ...opt,
      voters: selectedSet.has(opt.id) ? [...withoutVoter, voterUsername] : withoutVoter,
    };
  });

  return {
    ok: true,
    value: {
      ...post,
      poll: {
        ...post.poll,
        options: nextOptions,
      },
    },
  };
}

/**
 * Remove a user's existing vote from a poll so they can re-vote or withdraw.
 */
export function retractPollVote(post: Post, voterUsername: string): Post {
  if (!post.poll) return post;
  return {
    ...post,
    poll: {
      ...post.poll,
      options: post.poll.options.map((opt) => ({
        ...opt,
        voters: opt.voters.filter((u) => u !== voterUsername),
      })),
    },
  };
}

export function closePollEarly(post: Post, actorUsername: string): ValidationResult<Post> {
  if (!post.poll) {
    return { ok: false, error: 'This post does not contain a poll.' };
  }
  if (post.authorUsername !== actorUsername) {
    return { ok: false, error: 'Only the poll author can close this poll early.' };
  }
  return {
    ok: true,
    value: {
      ...post,
      poll: {
        ...post.poll,
        closedEarly: true,
      },
    },
  };
}

export function getRepostCount(posts: Post[], rootPostId: string): number {
  return posts.filter((p) => p.repostOfId === rootPostId).length;
}

export function getQuoteCount(posts: Post[], rootPostId: string): number {
  return posts.filter((p) => p.quoteOfId === rootPostId).length;
}

export function hasUserReposted(posts: Post[], rootPostId: string, username: string): boolean {
  return posts.some((p) => p.repostOfId === rootPostId && p.authorUsername === username);
}

export function getRepostersForPost(posts: Post[], rootPostId: string): string[] {
  return posts.filter((p) => p.repostOfId === rootPostId).map((p) => p.authorUsername);
}

/**
 * Toggle a persisted repost record. Always resolves target to the root original post
 * so reposting a reposted card toggles the repost on the underlying original.
 */
export function toggleRepost(
  posts: Post[],
  targetPostId: string,
  actorUsername: string,
  nowMs: number = Date.now(),
  idFactory: () => string = () => `repost-${nowMs}-${Math.random().toString(36).slice(2, 8)}`,
): { posts: Post[]; didRepost: boolean; rootPostId: string } {
  const root = resolveRootPost(posts, targetPostId);
  if (!root) {
    return { posts, didRepost: false, rootPostId: targetPostId };
  }

  const existing = posts.find(
    (p) => p.repostOfId === root.id && p.authorUsername === actorUsername,
  );
  if (existing) {
    return {
      posts: posts.filter((p) => p.id !== existing.id),
      didRepost: false,
      rootPostId: root.id,
    };
  }

  const repostRecord: Post = {
    id: idFactory(),
    authorUsername: actorUsername,
    content: '',
    mediaType: 'text',
    repostOfId: root.id,
    createdAt: new Date(nowMs).toISOString(),
    likedBy: [],
    bookmarkedBy: [],
    comments: [],
  };

  return {
    posts: [repostRecord, ...posts],
    didRepost: true,
    rootPostId: root.id,
  };
}

/**
 * Create a quote post referencing the root original post with required commentary.
 */
export function createQuotePost(
  posts: Post[],
  targetPostId: string,
  authorUsername: string,
  commentary: string,
  nowMs: number = Date.now(),
  idFactory: () => string = () => `quote-${nowMs}-${Math.random().toString(36).slice(2, 8)}`,
): ValidationResult<Post[]> {
  const trimmed = commentary.trim();
  if (!trimmed) {
    return { ok: false, error: 'Add a thought to quote this post.' };
  }
  if (trimmed.length > MAX_POST_LENGTH) {
    return { ok: false, error: `Quote commentary must be ${MAX_POST_LENGTH} characters or fewer.` };
  }

  const root = resolveRootPost(posts, targetPostId);
  if (!root) {
    return { ok: false, error: 'The original post could not be found.' };
  }

  const quotePost: Post = {
    id: idFactory(),
    authorUsername,
    content: trimmed,
    mediaType: 'text',
    quoteOfId: root.id,
    createdAt: new Date(nowMs).toISOString(),
    likedBy: [],
    bookmarkedBy: [],
    comments: [],
  };

  return { ok: true, value: [quotePost, ...posts] };
}

/**
 * Delete a post and cleanly cascade pure repost wrappers pointing to it.
 * Quote posts referencing a deleted post are preserved so users see "Original post unavailable".
 */
export function deletePostById(posts: Post[], postId: string, actorUsername: string): Post[] {
  const target = posts.find((p) => p.id === postId);
  if (!target || target.authorUsername !== actorUsername) {
    return posts;
  }
  return posts.filter((p) => p.id !== postId && p.repostOfId !== postId);
}

export function formatRelativeTime(isoString: string, nowMs: number = Date.now()): string {
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return 'now';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTimeRemaining(
  expiresAt: string,
  closedEarly?: boolean,
  nowMs: number = Date.now(),
): string {
  if (closedEarly) return 'Closed by author';
  const expiresMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresMs)) return 'Final results';
  const diffMs = expiresMs - nowMs;
  if (diffMs <= 0) return 'Final results';
  const totalMinutes = Math.ceil(diffMs / 60000);
  if (totalMinutes < 60) return `${totalMinutes}m left`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m left` : `${hours}h left`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h left` : `${days}d left`;
}

export function filterFeedPosts(params: {
  posts: Post[];
  view: NavView;
  feedFilter: FeedFilter;
  searchQuery: string;
  currentUsername: string;
  profileUsername: string;
  profileTab: ProfileTab;
  authorLookup: Record<string, { displayName: string; username: string }>;
}): Post[] {
  const {
    posts,
    view,
    feedFilter,
    searchQuery,
    currentUsername,
    profileUsername,
    profileTab,
    authorLookup,
  } = params;

  const sorted = [...posts].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  let scoped: Post[];

  if (view === 'polls') {
    scoped = sorted.filter((p) => p.mediaType === 'poll' && p.poll);
  } else if (view === 'reposts') {
    scoped = sorted.filter((p) => Boolean(p.repostOfId || p.quoteOfId));
  } else if (view === 'saved') {
    scoped = sorted.filter((p) => {
      const target = p.repostOfId ? resolveRootPost(posts, p.repostOfId) : p;
      return Boolean(target && target.bookmarkedBy.includes(currentUsername));
    });
  } else if (view === 'profile') {
    if (profileTab === 'posts') {
      scoped = sorted.filter(
        (p) => p.authorUsername === profileUsername && !p.repostOfId && !p.quoteOfId,
      );
    } else if (profileTab === 'polls') {
      scoped = sorted.filter(
        (p) => p.authorUsername === profileUsername && p.mediaType === 'poll' && p.poll,
      );
    } else if (profileTab === 'reposts_quotes') {
      scoped = sorted.filter(
        (p) => p.authorUsername === profileUsername && Boolean(p.repostOfId || p.quoteOfId),
      );
    } else {
      scoped = sorted.filter((p) => !p.repostOfId && p.likedBy.includes(profileUsername));
    }
  } else {
    if (feedFilter === 'polls') {
      scoped = sorted.filter((p) => p.mediaType === 'poll' && p.poll);
    } else if (feedFilter === 'reposts_quotes') {
      scoped = sorted.filter((p) => Boolean(p.repostOfId || p.quoteOfId));
    } else {
      scoped = sorted;
    }
  }

  const q = searchQuery.trim().toLowerCase();
  if (!q) return scoped;

  return scoped.filter((post) => {
    const root = post.repostOfId ? resolveRootPost(posts, post.repostOfId) : undefined;
    const quoted = post.quoteOfId ? resolveRootPost(posts, post.quoteOfId) : undefined;
    const candidates = [post, root, quoted].filter((x): x is Post => Boolean(x));

    return candidates.some((item) => {
      const author = authorLookup[item.authorUsername];
      const pollText = item.poll
        ? `${item.poll.question} ${item.poll.options.map((o) => o.text).join(' ')}`
        : '';
      const haystack = [
        item.content,
        pollText,
        item.authorUsername,
        author?.displayName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  });
}
