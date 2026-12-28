import {
  BarChart3,
  Bookmark,
  Home,
  Moon,
  Repeat2,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import type { NavView, User } from '../types/social';
import { Avatar, VerifiedIcon } from './Avatar';

interface SidebarProps {
  currentUser: User;
  activeView: NavView;
  isDark: boolean;
  savedCount: number;
  onSelectView: (view: NavView) => void;
  onToggleTheme: () => void;
  onFocusComposer: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'polls', label: 'Polls', shortLabel: 'Polls', icon: BarChart3 },
  { id: 'reposts', label: 'Reposts & Quotes', shortLabel: 'Reposts', icon: Repeat2 },
  { id: 'saved', label: 'Saved', shortLabel: 'Saved', icon: Bookmark },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: UserIcon },
];

export function Sidebar({
  currentUser,
  activeView,
  isDark,
  savedCount,
  onSelectView,
  onToggleTheme,
  onFocusComposer,
}: SidebarProps) {
  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col justify-between sticky top-0 h-screen w-[228px] lg:w-[252px] shrink-0 px-4 py-6 border-r border-slate-200 dark:border-white/8 bg-white dark:bg-[#0a0d14]">
        <div className="space-y-6">
          <div className="px-2">
            <button
              type="button"
              onClick={() => onSelectView('home')}
              className="font-display font-bold text-xl tracking-tight text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
            >
              SocialSphere
            </button>
          </div>

          <nav aria-label="Primary navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'saved' && savedCount > 0 && (
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {savedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onFocusComposer}
            className="w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            New post
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/6 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                Light theme
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                Dark theme
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('profile')}
            className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/6 transition-colors text-left cursor-pointer"
          >
            <Avatar user={currentUser} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {currentUser.displayName}
                </span>
                <VerifiedIcon show={currentUser.isVerified} />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                @{currentUser.username}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0a0d14]/95 backdrop-blur-md flex items-center justify-around px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg transition-colors cursor-pointer ${
                isActive
                  ? 'text-violet-700 dark:text-violet-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] font-medium whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
