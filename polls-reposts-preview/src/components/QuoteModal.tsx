import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Post, User } from '../types/social';
import { MAX_POST_LENGTH, formatRelativeTime } from '../utils/socialLogic';
import { Avatar } from './Avatar';

interface QuoteModalProps {
  originalPost: Post;
  originalAuthor?: User;
  currentUser: User;
  onClose: () => void;
  onSubmit: (originalPostId: string, commentary: string) => string | null;
}

export function QuoteModal({
  originalPost,
  originalAuthor,
  currentUser,
  onClose,
  onSubmit,
}: QuoteModalProps) {
  const [commentary, setCommentary] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSubmit(originalPost.id, commentary);
    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#101624] shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-white/8">
          <h2 id="quote-modal-title" className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Quote post
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/8 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="flex gap-3">
            <Avatar user={currentUser} size="md" />
            <div className="flex-1 min-w-0">
              <label htmlFor="quote-commentary" className="sr-only">
                Add your commentary
              </label>
              <textarea
                id="quote-commentary"
                autoFocus
                rows={3}
                maxLength={MAX_POST_LENGTH}
                value={commentary}
                onChange={(e) => {
                  setCommentary(e.target.value);
                  setError(null);
                }}
                placeholder="Add your perspective..."
                className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />

              <div className="mt-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-3.5">
                <div className="flex items-center gap-2 text-xs mb-1.5">
                  <Avatar
                    user={originalAuthor}
                    fallbackName={originalPost.authorUsername}
                    size="xs"
                  />
                  <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {originalAuthor?.displayName ?? originalPost.authorUsername}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    @{originalPost.authorUsername}
                  </span>
                  <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {formatRelativeTime(originalPost.createdAt)}
                  </span>
                </div>
                {originalPost.content && (
                  <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3">
                    {originalPost.content}
                  </p>
                )}
                {originalPost.poll && (
                  <p className="mt-1.5 text-xs text-violet-700 dark:text-violet-400 font-medium">
                    Poll: {originalPost.poll.question}
                  </p>
                )}
              </div>

              {error && (
                <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
                  {error}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {commentary.length}/{MAX_POST_LENGTH}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Post quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
