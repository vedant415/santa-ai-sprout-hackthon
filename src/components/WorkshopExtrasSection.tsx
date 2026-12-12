import { useState } from 'react';
import { Gift, Layers, Package } from 'lucide-react';
import type { DuoBundlePlan, WrappingPlan } from '../types/workshop';

interface WorkshopExtrasSectionProps {
  selectedGift: string;
  wrappingPlan: WrappingPlan | null;
  isWrappingLoading: boolean;
  wrappingError: string | null;
  onGenerateWrapping: () => void;
  duoBundle: DuoBundlePlan | null;
  isDuoLoading: boolean;
  duoError: string | null;
  onGenerateDuo: (splitRatio: number) => void;
}

export function WorkshopExtrasSection({
  selectedGift,
  wrappingPlan,
  isWrappingLoading,
  wrappingError,
  onGenerateWrapping,
  duoBundle,
  isDuoLoading,
  duoError,
  onGenerateDuo,
}: WorkshopExtrasSectionProps) {
  const [splitRatio, setSplitRatio] = useState(75);
  const companionPct = 100 - splitRatio;

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Wrapping & Presentation Planner */}
      <div className="flex flex-col justify-between rounded-2xl p-6 sm:p-7 workshop-glass">
        <div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
                <Package className="h-3.5 w-3.5" />
                <span>Wrapping &amp; Presentation Planner</span>
              </div>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
                Unboxing &amp; DIY Styling
              </h3>
            </div>

            <button
              type="button"
              disabled={isWrappingLoading}
              onClick={onGenerateWrapping}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#dab358]/40 bg-[#dab358]/15 px-4 py-2 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer sm:self-center"
            >
              <span>
                {isWrappingLoading
                  ? 'Designing...'
                  : wrappingPlan
                    ? 'Refresh Styling'
                    : 'Plan Wrapping & Unboxing'}
              </span>
            </button>
          </div>

          {wrappingError && (
            <p className="mt-3 text-xs text-rose-300">{wrappingError}</p>
          )}

          {wrappingPlan ? (
            <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-xs font-semibold text-[#f0cf7b]">
                  Theme: {wrappingPlan.themeTitle}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#e6dfd1]">
                  {wrappingPlan.paperAndColors}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#b3c7be]">
                  <span className="font-semibold text-[#f6f2e8]">
                    Ribbon &amp; Tag:{' '}
                  </span>
                  {wrappingPlan.ribbonAndTag}
                </p>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-[#f0cf7b]">
                  3-Step Unboxing Reveal
                </p>
                <ol className="mt-2.5 space-y-2 text-sm text-[#e6dfd1]">
                  {wrappingPlan.unboxingSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#dab358]">
                        0{idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs leading-relaxed text-[#b3c7be]">
              Generate matching DIY wrapping colors, hobby-inspired gift tag
              ideas, and a memorable reveal moment for{' '}
              <span className="text-[#f6f2e8]">{selectedGift}</span>.
            </p>
          )}
        </div>
      </div>

      {/* Interactive Gift Bundle / Make It a Duo Builder */}
      <div className="flex flex-col justify-between rounded-2xl p-6 sm:p-7 workshop-glass">
        <div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
                <Layers className="h-3.5 w-3.5" />
                <span>Make It a Duo Builder</span>
              </div>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
                Two-Part Gift Pairing
              </h3>
            </div>

            <button
              type="button"
              disabled={isDuoLoading}
              onClick={() => onGenerateDuo(splitRatio)}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#dab358]/40 bg-[#dab358]/15 px-4 py-2 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer sm:self-center"
            >
              <span>
                {isDuoLoading
                  ? 'Pairing Gifts...'
                  : duoBundle
                    ? 'Rebuild Duo'
                    : 'Split into a Gift Duo'}
              </span>
            </button>
          </div>

          {/* Interactive Budget Split Slider */}
          <div className="mt-4 rounded-xl border border-white/10 bg-[#04110c]/55 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#b3c7be]">Budget Split Ratio</span>
              <span className="font-mono-tabular font-semibold text-[#f0cf7b]">
                {splitRatio}% Main · {companionPct}% Pairing
              </span>
            </div>
            <input
              type="range"
              aria-label="Budget split ratio between centerpiece and companion gift"
              min={60}
              max={85}
              step={5}
              value={splitRatio}
              onChange={(e) => setSplitRatio(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#dab358]"
            />
          </div>

          {duoError && <p className="mt-3 text-xs text-rose-300">{duoError}</p>}

          {duoBundle ? (
            <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/12 bg-[#04110c]/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f0cf7b]">
                    <Gift className="h-3.5 w-3.5" />
                    <span>Centerpiece (~{splitRatio}%)</span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-semibold text-[#f6f2e8]">
                    {duoBundle.mainGift}
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#b3c7be]">
                    Est. {duoBundle.mainEstimatedPrice}
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#04110c]/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Companion Pairing (~{companionPct}%)</span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-semibold text-[#f6f2e8]">
                    {duoBundle.companionGift}
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#b3c7be]">
                    Est. {duoBundle.companionEstimatedPrice}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                <span className="text-[#b3c7be]">
                  Combined Estimated Range (AI estimate)
                </span>
                <span className="font-mono-tabular text-sm font-semibold text-[#f0cf7b]">
                  {duoBundle.combinedEstimatedPrice}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#e6dfd1]">
                {duoBundle.whyDuoWorks}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs leading-relaxed text-[#b3c7be]">
              Adjust the split slider above and ask the winning elf to turn{' '}
              <span className="text-[#f6f2e8]">{selectedGift}</span> into a
              centerpiece item plus a clever companion stocking stuffer.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
