import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookmarkCheck,
  CheckCircle2,
  Circle,
  FolderOpen,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type {
  GiftChecklistState,
  SavedGiftDossier,
} from '../types/workshop';
import { ELF_PROFILES } from '../data/characters';

interface SavedHistoryDrawerProps {
  isOpen: boolean;
  dossiers: SavedGiftDossier[];
  seasonalBudget: number;
  onUpdateSeasonalBudget: (amount: number) => void;
  onClose: () => void;
  onLoadDossier: (dossier: SavedGiftDossier) => void;
  onTogglePurchased: (id: string) => void;
  onToggleChecklistById: (id: string, key: keyof GiftChecklistState) => void;
  onDeleteDossier: (id: string) => void;
}

type DrawerFilter = 'all' | 'pending' | 'purchased';

function estimateMidpoint(priceText: string, fallbackBudget: string): number {
  const matches = priceText.replace(/,/g, '').match(/\d+(?:\.\d+)?/g);
  if (matches && matches.length > 0) {
    const nums = matches
      .slice(0, 2)
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length === 2) {
      return Math.round((nums[0] + nums[1]) / 2);
    }
    if (nums.length === 1) {
      return Math.round(nums[0]);
    }
  }
  const fb = Number(fallbackBudget);
  return Number.isFinite(fb) && fb > 0 ? Math.round(fb) : 0;
}

export function SavedHistoryDrawer({
  isOpen,
  dossiers,
  seasonalBudget,
  onUpdateSeasonalBudget,
  onClose,
  onLoadDossier,
  onTogglePurchased,
  onToggleChecklistById,
  onDeleteDossier,
}: SavedHistoryDrawerProps) {
  const [filter, setFilter] = useState<DrawerFilter>('all');
  const [isEditingCap, setIsEditingCap] = useState(false);
  const [capDraft, setCapDraft] = useState(String(seasonalBudget));

  const purchasedCount = dossiers.filter((d) => d.purchased).length;
  const pendingCount = dossiers.length - purchasedCount;

  const totalEstimatedSpend = useMemo(() => {
    return dossiers.reduce(
      (sum, item) =>
        sum +
        estimateMidpoint(item.verdict.estimatedPrice, item.recipient.budget),
      0
    );
  }, [dossiers]);

  const budgetPct =
    seasonalBudget > 0
      ? Math.min(100, Math.round((totalEstimatedSpend / seasonalBudget) * 100))
      : 0;
  const remainingBudget = seasonalBudget - totalEstimatedSpend;

  const filteredDossiers = useMemo(() => {
    if (filter === 'purchased') return dossiers.filter((d) => d.purchased);
    if (filter === 'pending') return dossiers.filter((d) => !d.purchased);
    return dossiers;
  }, [dossiers, filter]);

  const handleSaveCap = () => {
    const parsed = Number(capDraft);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 10_000_000) {
      onUpdateSeasonalBudget(Math.round(parsed));
    } else {
      setCapDraft(String(seasonalBudget));
    }
    setIsEditingCap(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Saved Workshop History"
            className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-[#dab358]/20 bg-[#051811] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Seasonal Budget &amp; Gift Ledger</span>
                </div>
                <h2 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
                  Workshop Shopping List
                </h2>
                <p className="mt-0.5 text-xs text-[#b3c7be]">
                  {dossiers.length} recipients · {purchasedCount} purchased
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close saved history"
                className="rounded-lg border border-white/15 p-2 text-[#b3c7be] transition-colors hover:border-[#dab358]/50 hover:text-[#f6f2e8] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Seasonal Budget Dashboard */}
            <div className="border-b border-white/10 bg-[#071f16]/80 px-6 py-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-[#b3c7be]">
                  <Wallet className="h-3.5 w-3.5 text-[#f0cf7b]" />
                  <span>Planned Est. Spend vs. Goal</span>
                </div>

                {isEditingCap ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={10}
                      max={1000000}
                      value={capDraft}
                      onChange={(e) => setCapDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCap()}
                      className="font-mono-tabular w-20 rounded-md border border-[#dab358]/60 bg-[#04110c] px-2 py-1 text-xs text-[#f6f2e8] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCap}
                      className="rounded-md bg-[#dab358] px-2 py-1 text-xs font-semibold text-[#061812] cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCapDraft(String(seasonalBudget));
                      setIsEditingCap(true);
                    }}
                    className="font-mono-tabular text-xs font-semibold text-[#f0cf7b] underline-offset-2 hover:underline cursor-pointer"
                  >
                    Goal: {seasonalBudget.toLocaleString()} (Edit)
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex items-baseline justify-between text-xs">
                <span className="font-mono-tabular text-sm font-semibold text-[#f6f2e8]">
                  ~{totalEstimatedSpend.toLocaleString()} est.
                </span>
                <span
                  className={`font-mono-tabular text-xs font-medium ${
                    remainingBudget >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {remainingBudget >= 0
                    ? `${remainingBudget.toLocaleString()} remaining`
                    : `${Math.abs(remainingBudget).toLocaleString()} over goal`}
                </span>
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    remainingBudget < 0 ? 'bg-rose-400' : 'bg-[#dab358]'
                  }`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>

              {dossiers.length > 0 && (
                <div className="mt-3.5 flex items-center gap-1.5 rounded-lg bg-[#04110c]/75 p-1">
                  {(
                    [
                      { id: 'all', label: `All (${dossiers.length})` },
                      { id: 'pending', label: `To Buy (${pendingCount})` },
                      { id: 'purchased', label: `Purchased (${purchasedCount})` },
                    ] as Array<{ id: DrawerFilter; label: string }>
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        filter === tab.id
                          ? 'bg-[#dab358] text-[#061812] font-semibold'
                          : 'text-[#b3c7be] hover:text-[#f6f2e8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {dossiers.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/3 p-6 text-center">
                  <p className="font-display text-lg font-medium text-[#f6f2e8]">
                    No saved verdicts yet
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#b3c7be]">
                    Once Santa delivers a final gift verdict, it is saved here
                    automatically so you can track your holiday budget and check
                    items off as bought, wrapped, and carded.
                  </p>
                </div>
              ) : filteredDossiers.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/3 p-6 text-center text-xs text-[#b3c7be]">
                  No recipients match this filter yet.
                </div>
              ) : (
                filteredDossiers.map((item) => {
                  const winner = ELF_PROFILES[item.verdict.winningElfId];
                  const savedDate = new Date(item.savedAt).toLocaleDateString(
                    undefined,
                    { month: 'short', day: 'numeric' }
                  );
                  const bought = item.checklist?.bought ?? item.purchased;
                  const wrapped = item.checklist?.wrapped ?? false;
                  const cardWritten =
                    item.checklist?.cardWritten ?? Boolean(item.giftNote);
                  const readyCount = [bought, wrapped, cardWritten].filter(
                    Boolean
                  ).length;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        item.purchased
                          ? 'border-emerald-400/35 bg-emerald-950/20'
                          : 'border-white/12 bg-[#082218]/75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#b3c7be]">
                            For{' '}
                            <span className="font-semibold text-[#f6f2e8]">
                              {item.recipient.recipientName}
                            </span>{' '}
                            · {item.recipient.occasion} · {savedDate}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-[#f6f2e8]">
                            {item.verdict.selectedGift}
                          </h3>
                          <p className="mt-1 text-xs">
                            <span className="font-mono-tabular font-semibold text-[#f0cf7b]">
                              {item.verdict.estimatedPrice}
                            </span>
                            <span className="text-[#b3c7be]">
                              {' '}
                              ·{' '}
                              <span className={winner.textAccentClass}>
                                {item.verdict.winningElfName}
                              </span>{' '}
                              · {readyCount}/3 ready
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteDossier(item.id)}
                          aria-label={`Remove ${item.recipient.recipientName}`}
                          className="rounded-lg p-1.5 text-[#b3c7be]/70 transition-colors hover:bg-rose-950/50 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Inline Quick Checklist */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(
                          [
                            { key: 'bought', label: 'Bought', done: bought },
                            { key: 'wrapped', label: 'Wrapped', done: wrapped },
                            { key: 'cardWritten', label: 'Card', done: cardWritten },
                          ] as Array<{
                            key: keyof GiftChecklistState;
                            label: string;
                            done: boolean;
                          }>
                        ).map((step) => (
                          <button
                            key={step.key}
                            type="button"
                            onClick={() =>
                              onToggleChecklistById(item.id, step.key)
                            }
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              step.done
                                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                : 'border-white/10 text-[#b3c7be]/80 hover:border-[#dab358]/40 hover:text-[#f6f2e8]'
                            }`}
                          >
                            {step.done ? (
                              <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                            ) : (
                              <Circle className="h-3 w-3" />
                            )}
                            <span>{step.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadDossier(item);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#dab358] px-3 py-1.5 text-xs font-semibold text-[#061812] transition-colors hover:bg-[#f0cf7b] cursor-pointer"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          <span>Open Dossier</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePurchased(item.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            item.purchased
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                              : 'border-white/15 text-[#b3c7be] hover:border-[#dab358]/50 hover:text-[#f6f2e8]'
                          }`}
                        >
                          {item.purchased ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Purchased</span>
                            </>
                          ) : (
                            <>
                              <Circle className="h-3.5 w-3.5" />
                              <span>Mark Purchased</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
