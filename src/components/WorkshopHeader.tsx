import { BookmarkCheck } from 'lucide-react';
import type { ScreenId } from '../types/workshop';

interface WorkshopHeaderProps {
  currentScreen: ScreenId;
  unlockedScreens: Set<ScreenId>;
  savedCount: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenHistory: () => void;
  onStartNew: () => void;
}

const NAV_ITEMS: Array<{ id: ScreenId; label: string }> = [
  { id: 'landing', label: 'Workshop' },
  { id: 'form', label: 'Gift Brief' },
  { id: 'recommendations', label: 'Elf Picks' },
  { id: 'debate', label: 'Debate' },
  { id: 'verdict', label: 'Verdict' },
];

export function WorkshopHeader({
  currentScreen,
  unlockedScreens,
  savedCount,
  onNavigate,
  onOpenHistory,
  onStartNew,
}: WorkshopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#dab358]/15 bg-[#051610]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-lg font-semibold tracking-tight text-[#f6f2e8] transition-colors hover:text-[#f0cf7b] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Santa&apos;s Workshop AI
        </button>

        {/* Zone 2: Concise single-line navigation links + Saved History link */}
        <nav
          aria-label="Workshop steps"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentScreen === item.id ||
              (currentScreen === 'share' && item.id === 'verdict');
            const isUnlocked = unlockedScreens.has(item.id);

            return (
              <button
                key={item.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#f0cf7b]'
                    : isUnlocked
                      ? 'text-[#b3c7be] hover:text-[#f6f2e8] cursor-pointer'
                      : 'text-[#b3c7be]/35 cursor-not-allowed'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-0.5 left-0 h-px bg-[#dab358]"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 py-1 text-[#b3c7be] transition-colors hover:text-[#f0cf7b] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            <span>Saved{savedCount > 0 ? ` (${savedCount})` : ''}</span>
          </button>
        </nav>

        {/* Zone 3: Primary action + compact mobile Saved trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            aria-label="Open Saved Gift History"
            className="inline-flex md:hidden items-center gap-1 rounded-lg border border-white/15 px-2.5 py-2 text-xs font-medium text-[#f6f2e8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-[#f0cf7b]" />
            <span>{savedCount}</span>
          </button>
          <button
            type="button"
            onClick={
              currentScreen === 'landing'
                ? () => onNavigate('form')
                : onStartNew
            }
            className="rounded-lg bg-[#dab358] px-4 py-2 text-xs font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentScreen === 'landing' ? 'Start Finding Gifts' : 'New Gift Search'}
          </button>
        </div>
      </div>
    </header>
  );
}
