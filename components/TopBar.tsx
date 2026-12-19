'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ActiveTab } from '@/lib/types';

export type StudioTheme = 'light' | 'dark';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onPrimaryAction: () => void;
  primaryLabel: string | null;
  primaryDisabled?: boolean;
  theme: StudioTheme;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'floor', label: 'Training Floor' },
  { id: 'range', label: 'Range & Balance' },
  { id: 'ledger', label: 'Study Ledger' },
  { id: 'method', label: 'Method' },
];

export default function TopBar({
  activeTab,
  onSelectTab,
  onPrimaryAction,
  primaryLabel,
  primaryDisabled = false,
  theme,
  onToggleTheme,
}: TopBarProps) {
  const nextThemeLabel =
    theme === 'dark' ? 'Switch to Daylight theme' : 'Switch to Evening theme';

  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('floor')}
          className="font-serif text-xl font-medium tracking-tight text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 rounded-sm"
        >
          Mizan
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 rounded-sm ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-line text-ink-muted hover:text-ink hover:border-line-strong hover:bg-surface-recessed transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {primaryLabel && (
            <button
              type="button"
              onClick={onPrimaryAction}
              disabled={primaryDisabled}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              {primaryLabel}
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between px-4 border-t border-line-subtle bg-canvas overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-ink border-accent'
                  : 'text-ink-muted border-transparent hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
