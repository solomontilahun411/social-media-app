import { useEffect, useState } from 'react';
import { BarChart3, Check, Lock } from 'lucide-react';
import type { Post } from '../types/social';
import {
  computePollResults,
  formatTimeRemaining,
  getUserSelectedOptionIds,
} from '../utils/socialLogic';

interface PollCardProps {
  post: Post;
  currentUsername: string;
  compact?: boolean;
  onVote: (postId: string, optionIds: string[]) => void;
  onRetractVote: (postId: string) => void;
  onClosePoll: (postId: string) => void;
}

export function PollCard({
  post,
  currentUsername,
  compact = false,
  onVote,
  onRetractVote,
  onClosePoll,
}: PollCardProps) {
  const poll = post.poll;
  const userSelections = poll ? getUserSelectedOptionIds(poll, currentUsername) : [];
  const hasVoted = userSelections.length > 0;

  const [pendingMulti, setPendingMulti] = useState<string[]>(userSelections);
  const [peekResults, setPeekResults] = useState(false);
  const [isEditingVote, setIsEditingVote] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setPendingMulti(userSelections);
  }, [userSelections.join('|')]);

  if (!poll) return null;

  const results = computePollResults(poll);
  const showResults = !isEditingVote && (hasVoted || results.isExpired || peekResults);
  const isAuthor = post.authorUsername === currentUsername;
  const remainingLabel = formatTimeRemaining(poll.expiresAt, poll.closedEarly);

  const handleSingleClick = (optionId: string) => {
    if (results.isExpired) return;
    setValidationError(null);
    setPeekResults(false);
    setIsEditingVote(false);
    onVote(post.id, [optionId]);
  };

  const toggleMultiOption = (optionId: string) => {
    if (results.isExpired) return;
    setValidationError(null);
    setPendingMulti((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId],
    );
  };

  const handleSubmitMulti = () => {
    if (pendingMulti.length === 0) {
      setValidationError('Select at least one option to submit your vote.');
      return;
    }
    setValidationError(null);
    setPeekResults(false);
    setIsEditingVote(false);
    onVote(post.id, pendingMulti);
  };

  return (
    <div
      className={`${compact ? 'mt-2' : 'mt-3'} rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-4`}
      data-testid={`poll-card-${post.id}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <p className="font-display font-semibold text-[15px] leading-snug text-slate-900 dark:text-slate-100">
          {poll.question}
        </p>
        {poll.allowMultiple && !results.isExpired && (
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            Multiple choice
          </span>
        )}
      </div>

      {showResults ? (
        <div className="space-y-2.5" role="region" aria-label={`Poll results for ${poll.question}`}>
          {results.options.map((opt) => {
            const isSelected = userSelections.includes(opt.id);
            const isLeading = results.isExpired ? opt.isWinner : opt.isWinner && results.uniqueVoters > 0;
            const scale = Math.max(0, Math.min(1, opt.percentage / 100));

            return (
              <div
                key={opt.id}
                className={`relative overflow-hidden rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-violet-500/60 bg-white dark:bg-[#131926]'
                    : 'border-slate-200/80 dark:border-white/8 bg-white/70 dark:bg-[#101520]'
                }`}
              >
                <div
                  aria-hidden="true"
                  className={`poll-bar-fill absolute inset-y-0 left-0 w-full ${
                    isSelected
                      ? 'bg-violet-600/20 dark:bg-violet-500/25'
                      : isLeading
                        ? 'bg-slate-900/8 dark:bg-white/12'
                        : 'bg-slate-200/60 dark:bg-white/6'
                  }`}
                  style={{ transform: `scaleX(${scale})` }}
                />
                <div className="relative flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px]">
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-sm leading-snug break-words ${
                        isSelected || isLeading
                          ? 'font-semibold text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.text}
                    </span>
                    {isSelected && (
                      <span className="sr-only sm:not-sr-only sm:inline text-xs text-violet-700 dark:text-violet-300 whitespace-nowrap shrink-0">
                        · Your vote
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {opt.votes}
                    </span>
                    <span
                      className={`w-10 text-right font-semibold ${
                        isSelected || isLeading
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.percentage}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="space-y-2"
          role={poll.allowMultiple ? 'group' : 'radiogroup'}
          aria-label={poll.question}
        >
          {poll.options.map((opt) => {
            const checked = poll.allowMultiple
              ? pendingMulti.includes(opt.id)
              : userSelections.includes(opt.id);

            return (
              <button
                key={opt.id}
                type="button"
                role={poll.allowMultiple ? 'checkbox' : 'radio'}
                aria-checked={checked}
                onClick={() =>
                  poll.allowMultiple ? toggleMultiOption(opt.id) : handleSingleClick(opt.id)
                }
                className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 min-h-[44px] text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
                  checked
                    ? 'border-violet-500 bg-violet-50 text-violet-900 dark:border-violet-400 dark:bg-violet-500/15 dark:text-violet-100'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-violet-400/70 hover:bg-violet-50/40 dark:border-white/12 dark:bg-[#111622] dark:text-slate-200 dark:hover:border-violet-400/60 dark:hover:bg-violet-500/10'
                }`}
              >
                <span className="min-w-0 truncate">{opt.text}</span>
                <span
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 flex items-center justify-center border transition-colors ${
                    poll.allowMultiple ? 'rounded' : 'rounded-full'
                  } ${
                    checked
                      ? 'border-violet-600 bg-violet-600 text-white dark:border-violet-400 dark:bg-violet-500'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}

          {validationError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 pt-1" role="alert">
              {validationError}
            </p>
          )}

          {poll.allowMultiple && (
            <div className="pt-1 flex items-center gap-3">
              <button
                type="button"
                onClick={handleSubmitMulti}
                className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
              >
                Submit vote
              </button>
              {isEditingVote && (
                <button
                  type="button"
                  onClick={() => {
                    setPendingMulti(userSelections);
                    setIsEditingVote(false);
                    setValidationError(null);
                  }}
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-white/8 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 tabular-nums">
          <span>
            {results.uniqueVoters} {results.uniqueVoters === 1 ? 'vote' : 'votes'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            {results.isExpired && <Lock className="h-3 w-3" aria-hidden="true" />}
            {remainingLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {!results.isExpired && hasVoted && !isEditingVote && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPendingMulti(userSelections);
                  setIsEditingVote(true);
                }}
                className="text-violet-700 dark:text-violet-400 hover:underline font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                Change vote
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditingVote(false);
                  onRetractVote(post.id);
                }}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                Remove vote
              </button>
            </>
          )}

          {!results.isExpired && !hasVoted && (
            <button
              type="button"
              onClick={() => setPeekResults((prev) => !prev)}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              {peekResults ? 'Hide results' : 'Show results'}
            </button>
          )}

          {!results.isExpired && isAuthor && (
            <button
              type="button"
              onClick={() => onClosePoll(post.id)}
              className="text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              Close poll
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
