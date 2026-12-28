import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import type { User } from '../types/social';

interface AvatarProps {
  user?: User;
  fallbackName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-5 w-5 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
};

export function Avatar({ user, fallbackName = 'User', size = 'md' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const label = user?.displayName ?? fallbackName;
  const initials = label
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (!user?.avatarUrl || imgFailed) {
    return (
      <div
        aria-hidden="true"
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full bg-violet-600/15 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-semibold flex items-center justify-center border border-violet-500/20`}
      >
        {initials || '?'}
      </div>
    );
  }

  return (
    <img
      src={user.avatarUrl}
      alt={label}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover bg-slate-200 dark:bg-slate-800`}
    />
  );
}

export function VerifiedIcon({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <BadgeCheck
      className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
      aria-label="Verified account"
    />
  );
}
