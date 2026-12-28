import { useState } from 'react';
import { BarChart3, Plus, Trash2 } from 'lucide-react';
import type { CreatePollInput, User } from '../types/social';
import {
  MAX_OPTION_LENGTH,
  MAX_POLL_OPTIONS,
  MAX_POST_LENGTH,
  MIN_POLL_OPTIONS,
  POLL_DURATION_OPTIONS,
} from '../utils/socialLogic';
import { Avatar } from './Avatar';

interface ComposerProps {
  currentUser: User;
  initialMode?: 'post' | 'poll';
  onCreateTextPost: (content: string) => string | null;
  onCreatePollPost: (input: CreatePollInput) => string | null;
}

export function Composer({
  currentUser,
  initialMode = 'post',
  onCreateTextPost,
  onCreatePollPost,
}: ComposerProps) {
  const [mode, setMode] = useState<'post' | 'poll'>(initialMode);
  const [content, setContent] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [durationHours, setDurationHours] = useState<number>(24);
  const [error, setError] = useState<string | null>(null);

  const handleAddOption = () => {
    if (pollOptions.length >= MAX_POLL_OPTIONS) return;
    setPollOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (pollOptions.length <= MIN_POLL_OPTIONS) return;
    setPollOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleOptionChange = (index: number, value: string) => {
    setError(null);
    setPollOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'post') {
      const validationError = onCreateTextPost(content);
      if (validationError) {
        setError(validationError);
        return;
      }
      setContent('');
      return;
    }

    const validationError = onCreatePollPost({
      question: pollQuestion,
      options: pollOptions,
      allowMultiple,
      durationHours,
      content,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setContent('');
    setPollQuestion('');
    setPollOptions(['', '']);
    setAllowMultiple(false);
    setDurationHours(24);
    setMode('post');
  };

  return (
    <section
      aria-label="Create a post or poll"
      className="border-b border-slate-200 dark:border-white/8 px-4 sm:px-6 py-4 bg-white dark:bg-[#0e131e]"
    >
      <form onSubmit={handleSubmit} className="flex gap-3">
        <Avatar user={currentUser} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-white/6"
              role="tablist"
              aria-label="Post type"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'post'}
                onClick={() => {
                  setMode('post');
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'post'
                    ? 'bg-white dark:bg-[#1a2234] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Post
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'poll'}
                onClick={() => {
                  setMode('poll');
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'poll'
                    ? 'bg-white dark:bg-[#1a2234] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                Poll
              </button>
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
              {content.length}/{MAX_POST_LENGTH}
            </span>
          </div>

          <label htmlFor="composer-content" className="sr-only">
            {mode === 'poll' ? 'Add optional context for your poll' : 'Write a post'}
          </label>
          <textarea
            id="composer-content"
            rows={mode === 'poll' ? 2 : 3}
            maxLength={MAX_POST_LENGTH}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError(null);
            }}
            placeholder={
              mode === 'poll'
                ? 'Add optional context above your poll...'
                : 'Share an update or start a discussion...'
            }
            className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />

          {mode === 'poll' && (
            <div className="mt-2 pt-3 border-t border-slate-200/80 dark:border-white/8 space-y-3 animate-fade-up">
              <div>
                <label
                  htmlFor="poll-question"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Poll question
                </label>
                <input
                  id="poll-question"
                  type="text"
                  value={pollQuestion}
                  maxLength={MAX_POST_LENGTH}
                  onChange={(e) => {
                    setPollQuestion(e.target.value);
                    setError(null);
                  }}
                  placeholder="Ask something clear and specific..."
                  className="w-full rounded-lg border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-[#131926] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500 dark:focus:border-violet-400"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Options
                </span>
                {pollOptions.map((option, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <label htmlFor={`poll-opt-${idx}`} className="sr-only">
                      Poll option {idx + 1}
                    </label>
                    <input
                      id={`poll-opt-${idx}`}
                      type="text"
                      value={option}
                      maxLength={MAX_OPTION_LENGTH}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 rounded-lg border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-[#131926] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-violet-500 dark:focus:border-violet-400"
                    />
                    {pollOptions.length > MIN_POLL_OPTIONS && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        aria-label={`Remove option ${idx + 1}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/6 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}

                {pollOptions.length < MAX_POLL_OPTIONS && (
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 pt-0.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add option ({pollOptions.length}/{MAX_POLL_OPTIONS})
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allowMultiple}
                    onChange={(e) => setAllowMultiple(e.target.checked)}
                    className="h-4 w-4 rounded accent-violet-600 cursor-pointer"
                  />
                  Allow multiple choices
                </label>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="poll-duration"
                    className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap"
                  >
                    Duration
                  </label>
                  <select
                    id="poll-duration"
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-[#131926] px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-violet-500 cursor-pointer"
                  >
                    {POLL_DURATION_OPTIONS.map((opt) => (
                      <option key={opt.hours} value={opt.hours}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
              {error}
            </p>
          )}

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/6 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
            >
              {mode === 'poll' ? 'Publish poll' : 'Publish post'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
