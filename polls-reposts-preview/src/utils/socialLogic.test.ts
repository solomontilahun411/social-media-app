import test from 'node:test';
import assert from 'node:assert/strict';
import {
  castPollVote,
  closePollEarly,
  computePollResults,
  createPollPost,
  createQuotePost,
  deletePostById,
  filterFeedPosts,
  getQuoteCount,
  getRepostCount,
  hasUserReposted,
  resolveRootPost,
  retractPollVote,
  toggleRepost,
} from './socialLogic';
import type { Post } from '../types/social';

const NOW = Date.parse('2026-12-28T12:00:00.000Z');

test('createPollPost validates required question, unique options, and bounds', () => {
  assert.equal(
    createPollPost({ question: '  ', options: ['A', 'B'], allowMultiple: false, durationHours: 24 }, 'solomon', NOW).ok,
    false,
  );
  assert.equal(
    createPollPost({ question: 'Best DB?', options: ['Postgres', ' '], allowMultiple: false, durationHours: 24 }, 'solomon', NOW).ok,
    false,
  );
  assert.equal(
    createPollPost({ question: 'Best DB?', options: ['Postgres', 'postgres'], allowMultiple: false, durationHours: 24 }, 'solomon', NOW).ok,
    false,
  );

  const created = createPollPost(
    {
      question: 'Next SocialSphere upgrade?',
      options: ['Polls', 'Reposts', 'Voice Notes'],
      allowMultiple: false,
      durationHours: 24,
      content: 'Cast your vote!',
    },
    'solomon',
    NOW,
    () => 'poll-1',
  );
  assert.equal(created.ok, true);
  assert.equal(created.value?.mediaType, 'poll');
  assert.equal(created.value?.poll?.options.length, 3);
  assert.equal(created.value?.id, 'poll-1');
});

test('single-choice poll voting prevents double counting and switches cleanly', () => {
  const created = createPollPost(
    { question: 'Stack?', options: ['Django', 'FastAPI', 'NestJS'], allowMultiple: false, durationHours: 24 },
    'solomon',
    NOW,
    () => 'poll-2',
  );
  assert.ok(created.value);

  const first = castPollVote(created.value, ['opt-1'], 'maya', NOW);
  assert.equal(first.ok, true);
  assert.ok(first.value);

  const second = castPollVote(first.value, ['opt-2'], 'maya', NOW);
  assert.equal(second.ok, true);
  assert.ok(second.value?.poll);

  const results = computePollResults(second.value.poll, NOW);
  assert.equal(results.uniqueVoters, 1);
  assert.equal(results.totalSelections, 1);
  assert.equal(results.options[0].votes, 0);
  assert.equal(results.options[1].votes, 1);
  assert.equal(results.options[1].percentage, 100);

  // Reject multi-option vote on single-choice poll
  const invalidMulti = castPollVote(second.value, ['opt-1', 'opt-2'], 'david', NOW);
  assert.equal(invalidMulti.ok, false);
});

test('multi-choice poll percentages calculate over unique voters', () => {
  const created = createPollPost(
    { question: 'Features?', options: ['Polls', 'Quotes', 'Groups'], allowMultiple: true, durationHours: 24 },
    'solomon',
    NOW,
    () => 'poll-3',
  );
  assert.ok(created.value);

  const v1 = castPollVote(created.value, ['opt-1', 'opt-2'], 'maya', NOW).value!;
  const v2 = castPollVote(v1, ['opt-1'], 'david', NOW).value!;
  const results = computePollResults(v2.poll!, NOW);

  assert.equal(results.uniqueVoters, 2);
  assert.equal(results.totalSelections, 3);
  assert.equal(results.options[0].percentage, 100); // 2 of 2 voters
  assert.equal(results.options[1].percentage, 50); // 1 of 2 voters
  assert.deepEqual(results.winnerIds, ['opt-1']);

  const retracted = retractPollVote(v2, 'maya');
  assert.equal(computePollResults(retracted.poll!, NOW).uniqueVoters, 1);
});

test('expired and early-closed polls reject new votes', () => {
  const created = createPollPost(
    { question: 'Close soon?', options: ['Yes', 'No'], allowMultiple: false, durationHours: 1 },
    'solomon',
    NOW,
    () => 'poll-4',
  );
  const pollPost = created.value!;

  const afterExpiry = castPollVote(pollPost, ['opt-1'], 'maya', NOW + 2 * 3600 * 1000);
  assert.equal(afterExpiry.ok, false);

  const unauthorizedClose = closePollEarly(pollPost, 'maya');
  assert.equal(unauthorizedClose.ok, false);

  const authorClose = closePollEarly(pollPost, 'solomon');
  assert.equal(authorClose.ok, true);
  const voteAfterClose = castPollVote(authorClose.value!, ['opt-1'], 'maya', NOW);
  assert.equal(voteAfterClose.ok, false);
});

test('single-choice rounding sums cleanly to 100%', () => {
  const pollPost: Post = {
    id: 'poll-round',
    authorUsername: 'solomon',
    content: '',
    mediaType: 'poll',
    poll: {
      question: 'Even split',
      allowMultiple: false,
      expiresAt: new Date(NOW + 3600 * 1000).toISOString(),
      options: [
        { id: 'a', text: 'A', voters: ['u1'] },
        { id: 'b', text: 'B', voters: ['u2'] },
        { id: 'c', text: 'C', voters: ['u3'] },
      ],
    },
    createdAt: new Date(NOW).toISOString(),
    likedBy: [],
    bookmarkedBy: [],
    comments: [],
  };
  const results = computePollResults(pollPost.poll!, NOW);
  const sum = results.options.reduce((acc, o) => acc + o.percentage, 0);
  assert.equal(sum, 100);
});

test('toggleRepost persists, resolves nested reposts, counts accurately, and undoes cleanly', () => {
  const basePosts: Post[] = [
    {
      id: 'orig-1',
      authorUsername: 'maya',
      content: 'Shipping polls next week.',
      mediaType: 'text',
      createdAt: new Date(NOW - 5000).toISOString(),
      likedBy: [],
      bookmarkedBy: [],
      comments: [],
    },
  ];

  const firstRepost = toggleRepost(basePosts, 'orig-1', 'david', NOW - 2000, () => 'rp-david');
  assert.equal(firstRepost.didRepost, true);
  assert.equal(getRepostCount(firstRepost.posts, 'orig-1'), 1);

  // Reposting David's repost wrapper should resolve to orig-1
  const nestedRepost = toggleRepost(firstRepost.posts, 'rp-david', 'solomon', NOW - 1000, () => 'rp-solomon');
  assert.equal(nestedRepost.didRepost, true);
  assert.equal(nestedRepost.rootPostId, 'orig-1');
  assert.equal(resolveRootPost(nestedRepost.posts, 'rp-solomon')?.id, 'orig-1');
  assert.equal(getRepostCount(nestedRepost.posts, 'orig-1'), 2);
  assert.equal(hasUserReposted(nestedRepost.posts, 'orig-1', 'solomon'), true);

  // Undo repost
  const undo = toggleRepost(nestedRepost.posts, 'orig-1', 'solomon', NOW);
  assert.equal(undo.didRepost, false);
  assert.equal(getRepostCount(undo.posts, 'orig-1'), 1);
  assert.equal(hasUserReposted(undo.posts, 'orig-1', 'solomon'), false);
});

test('createQuotePost validates commentary, preserves quote when original deleted, and filters properly', () => {
  const basePosts: Post[] = [
    {
      id: 'orig-2',
      authorUsername: 'maya',
      content: 'Design systems save weeks.',
      mediaType: 'text',
      createdAt: new Date(NOW - 5000).toISOString(),
      likedBy: [],
      bookmarkedBy: [],
      comments: [],
    },
  ];

  assert.equal(createQuotePost(basePosts, 'orig-2', 'solomon', '   ', NOW).ok, false);

  const quoted = createQuotePost(basePosts, 'orig-2', 'solomon', '100% agree on spacing tokens.', NOW, () => 'q-1');
  assert.equal(quoted.ok, true);
  assert.equal(getQuoteCount(quoted.value!, 'orig-2'), 1);

  const profileReposts = filterFeedPosts({
    posts: quoted.value!,
    view: 'profile',
    feedFilter: 'for_you',
    searchQuery: '',
    currentUsername: 'solomon',
    profileUsername: 'solomon',
    profileTab: 'reposts_quotes',
    authorLookup: {
      maya: { displayName: 'Maya Chen', username: 'maya' },
      solomon: { displayName: 'Solomon Tilahun', username: 'solomon' },
    },
  });
  assert.equal(profileReposts.length, 1);
  assert.equal(profileReposts[0].id, 'q-1');

  // Deleting original cascades pure reposts, preserves quotes
  const afterRepost = toggleRepost(quoted.value!, 'orig-2', 'david', NOW + 1000, () => 'rp-d').posts;
  const afterDelete = deletePostById(afterRepost, 'orig-2', 'maya');
  assert.equal(afterDelete.some((p) => p.id === 'orig-2'), false);
  assert.equal(afterDelete.some((p) => p.id === 'rp-d'), false);
  assert.equal(afterDelete.some((p) => p.id === 'q-1'), true);
});
