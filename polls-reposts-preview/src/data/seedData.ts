import type { Post, User } from '../types/social';

export const CURRENT_USERNAME = 'solomon_dev';

export const SEED_USERS: Record<string, User> = {
  solomon_dev: {
    username: 'solomon_dev',
    displayName: 'Solomon Tilahun',
    bio: 'Full-stack engineer building SocialSphere AI with Django, Channels, and Next.js.',
    location: 'Addis Ababa',
    avatarUrl: '/src/assets/images/avatar_solomon_1798482294208.jpg',
    isVerified: true,
    followersCount: 1420,
    followingCount: 286,
  },
  maya_design: {
    username: 'maya_design',
    displayName: 'Maya Chen',
    bio: 'Product designer obsessed with tactile typography, accessible systems, and fast UI.',
    location: 'Berlin',
    avatarUrl: '/src/assets/images/avatar_maya_1798482294904.jpg',
    isVerified: true,
    followersCount: 3890,
    followingCount: 412,
  },
  david_sys: {
    username: 'david_sys',
    displayName: 'David Park',
    bio: 'Distributed systems & PostgreSQL architect. Writing about WebSockets and Redis.',
    location: 'Toronto',
    avatarUrl: '/src/assets/images/avatar_david_1798482293852.jpg',
    isVerified: false,
    followersCount: 980,
    followingCount: 194,
  },
  helen_ai: {
    username: 'helen_ai',
    displayName: 'Helen Bekele',
    bio: 'ML researcher exploring multilingual NLP and practical creator tools.',
    location: 'Addis Ababa',
    avatarUrl: '/src/assets/images/avatar_helen_1798482294483.jpg',
    isVerified: true,
    followersCount: 2640,
    followingCount: 318,
  },
};

export function createSeedPosts(nowMs: number = Date.now()): Post[] {
  const hrs = (h: number) => new Date(nowMs + h * 3600 * 1000).toISOString();
  const minsAgo = (m: number) => new Date(nowMs - m * 60 * 1000).toISOString();

  return [
    {
      id: 'post-poll-realtime',
      authorUsername: 'david_sys',
      content:
        'Before we scale our Django Channels WebSocket layer beyond a single worker, where should we put our engineering time first?',
      mediaType: 'poll',
      poll: {
        question: 'First backend hardening task for SocialSphere?',
        allowMultiple: false,
        expiresAt: hrs(18),
        options: [
          {
            id: 'opt-1',
            text: 'JWT auth middleware for WebSockets',
            voters: ['solomon_dev', 'maya_design', 'helen_ai', 'elias_m', 'sara_k', 'noah_b'],
          },
          {
            id: 'opt-2',
            text: 'Redis channel layer for multi-worker',
            voters: ['david_sys', 'liam_t', 'ruth_g'],
          },
          {
            id: 'opt-3',
            text: 'Move uploads to S3 / Cloudinary',
            voters: ['hanna_d', 'omar_a'],
          },
        ],
      },
      createdAt: minsAgo(24),
      likedBy: ['maya_design', 'helen_ai'],
      bookmarkedBy: ['solomon_dev'],
      comments: [
        {
          id: 'c-1',
          authorUsername: 'helen_ai',
          content: 'JWT verification on connect definitely comes first—zero ambiguity on security.',
          createdAt: minsAgo(19),
        },
        {
          id: 'c-2',
          authorUsername: 'david_sys',
          content: 'Agreed! Redis right after so notifications survive horizontal scaling.',
          createdAt: minsAgo(11),
        },
      ],
    },
    {
      id: 'post-quote-coffee',
      authorUsername: 'maya_design',
      content:
        'Love how clean this setup feels. Great ambient lighting makes evening UI polish sessions twice as focused.',
      mediaType: 'text',
      quoteOfId: 'post-photo-desk',
      createdAt: minsAgo(52),
      likedBy: ['solomon_dev', 'david_sys'],
      bookmarkedBy: [],
      comments: [
        {
          id: 'c-3',
          authorUsername: 'solomon_dev',
          content: 'Appreciate it! Warm desk lamp + dark slate editor is unbeatable.',
          createdAt: minsAgo(38),
        },
      ],
    },
    {
      id: 'post-poll-multi',
      authorUsername: 'helen_ai',
      content:
        'Testing multi-choice polls! Pick every feature you actually use weekly in a social feed.',
      mediaType: 'poll',
      poll: {
        question: 'Which social features do you use every week?',
        allowMultiple: true,
        expiresAt: hrs(54),
        options: [
          {
            id: 'opt-1',
            text: 'Interactive polls & quick feedback',
            voters: ['maya_design', 'david_sys', 'elias_m', 'ruth_g', 'sara_k'],
          },
          {
            id: 'opt-2',
            text: 'Quote posts with commentary',
            voters: ['maya_design', 'helen_ai', 'noah_b', 'sara_k'],
          },
          {
            id: 'opt-3',
            text: 'Saved bookmarks for later reading',
            voters: ['david_sys', 'helen_ai', 'omar_a'],
          },
          {
            id: 'opt-4',
            text: 'Threaded topic communities',
            voters: ['elias_m', 'liam_t'],
          },
        ],
      },
      createdAt: minsAgo(115),
      likedBy: ['solomon_dev', 'maya_design', 'david_sys'],
      bookmarkedBy: [],
      comments: [],
    },
    {
      id: 'post-repost-seed',
      authorUsername: 'david_sys',
      content: '',
      mediaType: 'text',
      repostOfId: 'post-photo-coffee',
      createdAt: minsAgo(140),
      likedBy: [],
      bookmarkedBy: [],
      comments: [],
    },
    {
      id: 'post-photo-desk',
      authorUsername: 'solomon_dev',
      content:
        'Evening refactor session on SocialSphere. Just moved polls and quote-posts out of local mock toggles into clean, testable data models.',
      mediaType: 'image',
      mediaUrl: '/src/assets/images/post_architecture_desk_1798482294583.jpg',
      mediaAlt: 'Modern developer workspace at dusk with ultrawide monitor showing dark mode code editor',
      createdAt: minsAgo(210),
      likedBy: ['maya_design', 'helen_ai', 'david_sys'],
      bookmarkedBy: ['maya_design'],
      comments: [],
    },
    {
      id: 'post-photo-coffee',
      authorUsername: 'helen_ai',
      content:
        'Weekend coffee ceremony in Addis before diving into evaluation benchmarks. Good ideas almost always start around the jebena.',
      mediaType: 'image',
      mediaUrl: '/src/assets/images/post_coffee_addis_1798482294962.jpg',
      mediaAlt: 'Overhead view of a matte black Ethiopian ceramic jebena pouring coffee on a dark slate table',
      createdAt: minsAgo(360),
      likedBy: ['solomon_dev', 'maya_design'],
      bookmarkedBy: ['solomon_dev'],
      comments: [],
    },
    {
      id: 'post-poll-closed',
      authorUsername: 'maya_design',
      content: 'Thanks to everyone who voted on the typography refresh! Final results are locked in.',
      mediaType: 'poll',
      poll: {
        question: 'Winning display font pairing for SocialSphere?',
        allowMultiple: false,
        expiresAt: hrs(-4),
        options: [
          {
            id: 'opt-1',
            text: 'Plus Jakarta Sans + DM Sans',
            voters: ['solomon_dev', 'maya_design', 'david_sys', 'helen_ai', 'sara_k', 'omar_a', 'elias_m'],
          },
          {
            id: 'opt-2',
            text: 'Manrope + Public Sans',
            voters: ['noah_b', 'liam_t', 'ruth_g'],
          },
          {
            id: 'opt-3',
            text: 'Outfit + Lora',
            voters: ['hanna_d'],
          },
        ],
      },
      createdAt: minsAgo(1560),
      likedBy: ['solomon_dev', 'david_sys', 'helen_ai'],
      bookmarkedBy: [],
      comments: [
        {
          id: 'c-4',
          authorUsername: 'maya_design',
          content: 'Already live across the feed—tabular numerals on poll percentages feel so crisp.',
          createdAt: minsAgo(1240),
        },
      ],
    },
  ];
}
