export interface User {
  username: string;
  displayName: string;
  bio: string;
  location: string;
  avatarUrl: string;
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
}

export interface PollOption {
  id: string;
  text: string;
  /** Initial seed or external voter usernames who selected this option */
  voters: string[];
}

export interface Poll {
  question: string;
  options: PollOption[];
  allowMultiple: boolean;
  expiresAt: string;
  closedEarly?: boolean;
}

export interface Comment {
  id: string;
  authorUsername: string;
  content: string;
  createdAt: string;
}

export type MediaType = 'text' | 'image' | 'poll';

export interface Post {
  id: string;
  authorUsername: string;
  content: string;
  mediaType: MediaType;
  mediaUrl?: string;
  mediaAlt?: string;
  poll?: Poll;
  /** Present when this post is a pure repost (no added commentary) */
  repostOfId?: string;
  /** Present when this post is a quote post (commentary + embedded original) */
  quoteOfId?: string;
  createdAt: string;
  likedBy: string[];
  bookmarkedBy: string[];
  comments: Comment[];
}

export type NavView = 'home' | 'polls' | 'reposts' | 'saved' | 'profile';
export type FeedFilter = 'for_you' | 'polls' | 'reposts_quotes';
export type ProfileTab = 'posts' | 'polls' | 'reposts_quotes' | 'likes';

export interface PollOptionResult {
  id: string;
  text: string;
  votes: number;
  percentage: number;
  isWinner: boolean;
  voters: string[];
}

export interface PollResults {
  totalSelections: number;
  uniqueVoters: number;
  isExpired: boolean;
  isClosedEarly: boolean;
  options: PollOptionResult[];
  winnerIds: string[];
}

export interface CreatePollInput {
  question: string;
  options: string[];
  allowMultiple: boolean;
  durationHours: number;
  content?: string;
}

export interface ValidationResult<T> {
  ok: boolean;
  error?: string;
  value?: T;
}
