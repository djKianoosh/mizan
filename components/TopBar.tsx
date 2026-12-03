'use client';

import React from 'react';
import { ActiveTab } from '@/lib/types';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onPrimaryAction: () => void;
  primaryLabel: string;
  primaryDisabled?: boolean;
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
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F7]/95 backdrop-blur-sm border-b border-[#DCE0DC]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('floor')}
          className="font-serif text-xl font-medium tracking-tight text-[#171A19] hover:text-[#1B4D3E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-sm"
        >
          Mizan
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-sm ${
                  isActive
                    ? 'text-[#171A19]'
                    : 'text-[#525A57] hover:text-[#171A19]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[17px] h-[1.5px] bg-[#1B4D3E]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={primaryDisabled}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F7]"
          >
            {primaryLabel}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip (compact single-line, total sticky height stays < 12% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between px-4 border-t border-[#E6EAE6] bg-[#F7F8F7] overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-[#171A19] border-[#1B4D3E]'
                  : 'text-[#525A57] border-transparent hover:text-[#171A19]'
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
