import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { NavView } from '../lib/types';

interface HeaderProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  nightMode: boolean;
  onToggleNightMode: () => void;
}

const NAV_ITEMS: Array<{ id: NavView; label: string }> = [
  { id: 'mood', label: 'Mood' },
  { id: 'habits', label: 'Habits' },
  { id: 'notes', label: 'Notes' },
  { id: 'focus', label: 'Focus' },
  { id: 'settings', label: 'Settings' },
];

export function Header({ activeView, onSelectView, nightMode, onToggleNightMode }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: NavView) => {
    onSelectView(view);
    setMobileOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 px-4 pt-3 sm:px-8 sm:pt-4">
      <div className="ms-glass mx-auto flex h-14 max-w-5xl items-center justify-between gap-8 rounded-2xl px-5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('mood')}
          className="font-display shrink-0 whitespace-nowrap text-2xl font-semibold tracking-tight text-[var(--ms-ink)] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          MindSpace
        </button>

        {/* Zone 2: Clean single-line text navigation (no pills, no leaf icons) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] ${
                  active
                    ? 'font-medium text-[var(--ms-ink)]'
                    : 'font-normal text-[var(--ms-ink-muted)] hover:text-[var(--ms-ink)]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-[var(--ms-accent)] transition-transform duration-200 ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-75'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Night Mode toggle + mobile drawer trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? 'Switch to day forest theme' : 'Switch to night forest theme'}
            aria-pressed={nightMode}
            className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--ms-border)] bg-[var(--ms-accent-soft)] px-3.5 text-xs font-medium text-[var(--ms-ink)] transition-colors hover:bg-[var(--ms-accent)] hover:text-[var(--ms-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)]"
          >
            {nightMode ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{nightMode ? 'Day' : 'Night'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--ms-border)] text-[var(--ms-ink)] transition-colors hover:bg-[var(--ms-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="ms-glass-strong ms-panel-enter mx-auto mt-2 flex max-w-5xl flex-col gap-1 rounded-2xl p-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex h-11 w-full items-center rounded-xl px-4 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ms-accent)] ${
                  active
                    ? 'bg-[var(--ms-accent-soft)] font-medium text-[var(--ms-ink)]'
                    : 'text-[var(--ms-ink-muted)] hover:bg-[var(--ms-accent-soft)] hover:text-[var(--ms-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
