import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ExternalLink,
  Gift,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  CustomPersonalizationPlan,
  DuoBundlePlan,
  ElfId,
  ElfReaction,
  GroundedProductsResult,
  PersonalizationStyle,
  RecipientProfile,
  SantaVerdict,
  WrappingPlan,
} from '../../types/workshop';
import {
  ELF_PROFILES,
  SANTA_PROFILE,
  getMysteryElfLabel,
} from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';
import { WorkshopExtrasSection } from '../WorkshopExtrasSection';
import { GiftPersonalizeStudio } from '../GiftPersonalizeStudio';
import { CelebrationBurst } from '../CelebrationBurst';
import { useWorkshopAudio } from '../../hooks/useWorkshopAudio';
import { isSafeHttpUrl } from '../../utils/api';

interface VerdictScreenProps {
  recipient: RecipientProfile;
  verdict: SantaVerdict | null;
  isLoading: boolean;
  error: string | null;
  isUnwrapped: boolean;
  isBlindMode: boolean;
  blindOrder: ElfId[];
  elfReactions: Partial<Record<ElfId, ElfReaction>>;
  onUnwrap: () => void;
  groundedProducts: GroundedProductsResult | null;
  isSearchingProducts: boolean;
  productSearchError: string | null;
  wrappingPlan: WrappingPlan | null;
  isWrappingLoading: boolean;
  wrappingError: string | null;
  duoBundle: DuoBundlePlan | null;
  isDuoLoading: boolean;
  duoError: string | null;
  customPersonalization: CustomPersonalizationPlan | null;
  isPersonalizing: boolean;
  personalizeError: string | null;
  isPurchased: boolean;
  onTogglePurchased: () => void;
  onSearchProducts: () => void;
  onGenerateWrapping: () => void;
  onGenerateDuo: (splitRatio: number) => void;
  onGeneratePersonalization: (
    style: PersonalizationStyle,
    customFocus: string
  ) => void;
  onUpdatePersonalization: (updated: CustomPersonalizationPlan) => void;
  onBackToDebate: () => void;
  onProceedToShare: () => void;
  onRetry: () => void;
}

function playFestiveChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // ignore Web Audio autoplay restrictions
  }
}

export function VerdictScreen({
  recipient,
  verdict,
  isLoading,
  error,
  isUnwrapped,
  isBlindMode,
  blindOrder,
  elfReactions,
  onUnwrap,
  groundedProducts,
  isSearchingProducts,
  productSearchError,
  wrappingPlan,
  isWrappingLoading,
  wrappingError,
  duoBundle,
  isDuoLoading,
  duoError,
  customPersonalization,
  isPersonalizing,
  personalizeError,
  isPurchased,
  onTogglePurchased,
  onSearchProducts,
  onGenerateWrapping,
  onGenerateDuo,
  onGeneratePersonalization,
  onUpdatePersonalization,
  onBackToDebate,
  onProceedToShare,
  onRetry,
}: VerdictScreenProps) {
  const winningElf = verdict ? ELF_PROFILES[verdict.winningElfId] : null;
  const { playingId, loadingId, audioError, speak, stop } = useWorkshopAudio();
  const [showBurst, setShowBurst] = useState(false);
  const [selectedCriterion, setSelectedCriterion] = useState<string | null>(null);

  const handleHearSanta = () => {
    if (!verdict) return;
    const script = `Ho ho ho! For ${recipient.recipientName}, my final choice is ${verdict.selectedGift}, endorsed by ${verdict.winningElfName}. ${verdict.whySantaSelectedIt} ${verdict.santaClosingRemark}`;
    speak('santa-verdict', 'santa', script);
  };

  const handleUnwrapClick = () => {
    playFestiveChime();
    setShowBurst(true);
    window.setTimeout(() => setShowBurst(false), 2100);
    onUnwrap();
  };

  const starredElfId = (['practical', 'sentimental', 'chaotic'] as ElfId[]).find(
    (id) => elfReactions[id] === 'favorite'
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <CelebrationBurst active={showBurst} />
      <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#f0cf7b]">
            Step 04 · Santa&apos;s Final Decision
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            The Official Workshop Verdict for {recipient.recipientName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {verdict && (
            <>
              <button
                type="button"
                onClick={onTogglePurchased}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isPurchased
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 text-[#f6f2e8] hover:border-[#dab358]/50'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isPurchased ? 'Marked Purchased' : 'Saved · Mark Purchased'}</span>
              </button>
              <button
                type="button"
                disabled={loadingId === 'santa-verdict'}
                onClick={handleHearSanta}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/10 px-4 py-2.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {playingId === 'santa-verdict' ? (
                  <>
                    <Square className="h-3.5 w-3.5" />
                    <span>Stop Santa</span>
                  </>
                ) : (
                  <>
                    <Volume2
                      className={`h-3.5 w-3.5 ${
                        loadingId === 'santa-verdict' ? 'animate-pulse' : ''
                      }`}
                    />
                    <span>
                      {loadingId === 'santa-verdict'
                        ? 'Preparing Voice...'
                        : "Hear Santa's Verdict"}
                    </span>
                  </>
                )}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              stop();
              onBackToDebate();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Debate</span>
          </button>
          {verdict && (
            <button
              type="button"
              onClick={() => {
                stop();
                onProceedToShare();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-2.5 text-xs font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Share &amp; Compare Results</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-rose-400/40 bg-rose-950/50 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
            <div>
              <p className="text-sm font-semibold text-rose-100">
                Santa could not finalize the verdict
              </p>
              <p className="mt-0.5 text-sm text-rose-200/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-200 px-4 py-2 text-xs font-semibold text-rose-950 transition-colors hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry Verdict</span>
          </button>
        </div>
      )}

      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-10 flex flex-col items-center justify-center rounded-2xl p-12 text-center workshop-glass-elevated"
        >
          <PortraitAvatar
            src={SANTA_PROFILE.imagePath}
            alt="Santa Claus reviewing gift ledger"
            fallbackLabel="Santa Claus"
            className="h-24 w-24 rounded-2xl border border-[#dab358]/50"
          />
          <h2 className="mt-6 font-display text-2xl font-semibold text-[#f6f2e8]">
            Santa is reviewing the workshop ledger...
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#b3c7be]">
            Weighing all three elf arguments against your {recipient.budget}{' '}
            {recipient.currency} budget and {recipient.recipientName}&apos;s
            interests.
          </p>
          <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-[#dab358]"
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      )}

      {audioError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-xs text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{audioError}</span>
        </div>
      )}

      {!isLoading && verdict && winningElf && !isUnwrapped && (
        <motion.section
          initial={{ opacity: 0, scale: 0.95, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-col items-center rounded-2xl border border-[#dab358]/50 p-10 text-center workshop-glass-elevated sm:p-14"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
          >
            <PortraitAvatar
              src={SANTA_PROFILE.imagePath}
              alt="Santa Claus holding final sealed gift"
              fallbackLabel="Santa Claus"
              className="h-24 w-24 rounded-2xl border border-[#dab358]/60 shadow-[0_0_28px_rgba(218,179,88,0.22)]"
            />
          </motion.div>
          <p className="mt-6 text-xs font-semibold tracking-wide text-[#f0cf7b]">
            Sealed by Santa&apos;s Workshop Council
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#f6f2e8] sm:text-4xl">
            Santa Has Selected {recipient.recipientName}&apos;s Gift
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b3c7be]">
            After weighing all three elf picks and your debate challenges against
            your {recipient.budget} {recipient.currency} budget, the final
            verdict is wrapped and ready.
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleUnwrapClick}
            className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-[#dab358] px-8 py-4 text-base font-semibold text-[#061812] shadow-[0_0_32px_rgba(218,179,88,0.3)] transition-colors duration-150 hover:bg-[#f0cf7b] cursor-pointer"
          >
            <Gift className="h-5 w-5" />
            <span>Tap to Unwrap Santa&apos;s Choice</span>
            <Sparkles className="h-4 w-4" />
          </motion.button>
        </motion.section>
      )}

      {!isLoading && verdict && winningElf && isUnwrapped && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 space-y-8"
        >
          {/* Hero Final Reveal Card */}
          <section className="grid grid-cols-1 gap-8 rounded-2xl p-7 sm:p-10 workshop-glass-elevated lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-start gap-4 lg:col-span-4"
            >
              <div className="relative w-full max-w-[280px] overflow-hidden rounded-2xl border border-[#dab358]/40">
                <PortraitAvatar
                  src={SANTA_PROFILE.imagePath}
                  alt="Santa Claus"
                  fallbackLabel="Santa Claus"
                  className="aspect-square w-full"
                />
              </div>
              <div className="flex items-center gap-3">
                <PortraitAvatar
                  src={winningElf.imagePath}
                  alt={verdict.winningElfName}
                  fallbackLabel={winningElf.givenName}
                  className="h-10 w-10 rounded-lg border border-[#dab358]/40"
                />
                <div className="text-xs">
                  <p className="text-[#b3c7be]">Winning Proposal By</p>
                  <p className={`font-semibold ${winningElf.textAccentClass}`}>
                    {verdict.winningElfName}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
                <Award className="h-4 w-4" />
                <span>Santa&apos;s Selected Gift</span>
              </div>

              <h2
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {verdict.selectedGift}
              </h2>

              {isBlindMode && (
                <div className="mt-4 rounded-xl border border-[#dab358]/40 bg-[#dab358]/12 px-4 py-3 text-xs leading-relaxed text-[#f0cf7b]">
                  Blind Mode Reveal: {getMysteryElfLabel(verdict.winningElfId, blindOrder).title} was{' '}
                  <span className="font-semibold text-[#f6f2e8]">
                    {winningElf.givenName} ({verdict.winningElfName})
                  </span>
                  {starredElfId
                    ? starredElfId === verdict.winningElfId
                      ? ' — matching the pick you starred!'
                      : ` — while you starred ${getMysteryElfLabel(starredElfId, blindOrder).title} (${ELF_PROFILES[starredElfId].givenName}).`
                    : '.'}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-baseline gap-3 text-sm">
                <span className="text-[#b3c7be]">Estimated Price Range:</span>
                <span className="font-mono-tabular text-base font-semibold text-[#f0cf7b]">
                  {verdict.estimatedPrice}
                </span>
                <span aria-hidden="true" className="text-[#b3c7be]/40">
                  ·
                </span>
                <span className="text-xs text-[#b3c7be]">
                  Target Budget: {recipient.budget} {recipient.currency}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-[#f0cf7b]">
                    Why Santa Selected It
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#e6dfd1]">
                    {verdict.whySantaSelectedIt}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-[#f0cf7b]">
                    How It Matches {recipient.recipientName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#e6dfd1]">
                    {verdict.howItMatchesRecipient}
                  </p>
                </div>
              </div>

              <p className="mt-6 border-t border-white/10 pt-5 text-sm italic leading-relaxed text-[#b3c7be]">
                &ldquo;{verdict.santaClosingRemark}&rdquo; — Santa Claus
              </p>

              {verdict.personalizationTouch && (
                <div className="mt-4 rounded-xl border border-[#dab358]/30 bg-[#04110c]/60 px-4 py-3 text-xs leading-relaxed text-[#e6dfd1]">
                  <span className="font-semibold text-[#f0cf7b]">
                    Santa&apos;s Personalization Touch:{' '}
                  </span>
                  {verdict.personalizationTouch}
                </div>
              )}
            </motion.div>
          </section>

          {/* Santa's 4-Criterion Evaluation Matrix */}
          {verdict.evaluationMatrix && verdict.evaluationMatrix.length > 0 && (
            <section className="rounded-2xl p-6 sm:p-7 workshop-glass">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#f6f2e8]">
                    Council Evaluation Matrix
                  </h3>
                  <p className="mt-1 text-xs text-[#b3c7be]">
                    How Santa weighed each elf&apos;s proposal across the four
                    workshop criteria
                  </p>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/15 text-xs font-semibold text-[#b3c7be]">
                      <th className="py-3 pr-4">Criterion</th>
                      <th className="px-4 py-3 text-emerald-300">Practical Elf</th>
                      <th className="px-4 py-3 text-rose-300">Sentimental Elf</th>
                      <th className="px-4 py-3 text-amber-300">Chaotic Elf</th>
                      <th className="py-3 pl-4 text-right text-[#f0cf7b]">
                        Leader
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {verdict.evaluationMatrix.map((row) => {
                      const leader = ELF_PROFILES[row.leaderElfId];
                      const isRowFocused = selectedCriterion === row.criterion;
                      return (
                        <tr
                          key={row.criterion}
                          onClick={() =>
                            setSelectedCriterion(isRowFocused ? null : row.criterion)
                          }
                          className={`border-b border-white/8 transition-colors last:border-b-0 cursor-pointer ${
                            isRowFocused ? 'bg-[#dab358]/10' : 'hover:bg-white/4'
                          }`}
                        >
                          <td className="py-3.5 pr-4 font-medium text-[#f6f2e8]">
                            {row.criterion}
                          </td>
                          <td
                            className={`px-4 py-3.5 ${
                              row.leaderElfId === 'practical'
                                ? 'font-semibold text-emerald-300'
                                : 'text-[#b3c7be]'
                            }`}
                          >
                            {row.practicalRating}
                          </td>
                          <td
                            className={`px-4 py-3.5 ${
                              row.leaderElfId === 'sentimental'
                                ? 'font-semibold text-rose-300'
                                : 'text-[#b3c7be]'
                            }`}
                          >
                            {row.sentimentalRating}
                          </td>
                          <td
                            className={`px-4 py-3.5 ${
                              row.leaderElfId === 'chaotic'
                                ? 'font-semibold text-amber-300'
                                : 'text-[#b3c7be]'
                            }`}
                          >
                            {row.chaoticRating}
                          </td>
                          <td
                            className={`py-3.5 pl-4 text-right text-xs font-semibold ${leader.textAccentClass}`}
                          >
                            {leader.name}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {selectedCriterion && (
                <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#b3c7be]">
                  Selected criterion:{' '}
                  <span className="font-semibold text-[#f0cf7b]">
                    {selectedCriterion}
                  </span>{' '}
                  — led by{' '}
                  <span className="font-semibold text-[#f6f2e8]">
                    {
                      ELF_PROFILES[
                        verdict.evaluationMatrix.find(
                          (r) => r.criterion === selectedCriterion
                        )?.leaderElfId || verdict.winningElfId
                      ].name
                    }
                  </span>
                  . Click row again to clear highlight.
                </p>
              )}
            </section>
          )}

          {/* Why It Beats the Alternatives + Tips */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl p-6 sm:p-7 workshop-glass lg:col-span-7">
              <h3 className="font-display text-xl font-semibold text-[#f6f2e8]">
                Why It Beats the Alternatives
              </h3>
              <div className="mt-5 space-y-5">
                {verdict.whyItBeatsAlternatives.map((alt) => {
                  const altChar = ELF_PROFILES[alt.elfId];
                  return (
                    <div
                      key={alt.elfId}
                      className="flex items-start gap-4 border-t border-white/10 pt-5 first:border-t-0 first:pt-0"
                    >
                      <PortraitAvatar
                        src={altChar.imagePath}
                        alt={alt.characterName}
                        fallbackLabel={altChar.givenName}
                        className="h-12 w-12 rounded-xl border border-white/15 shrink-0"
                      />
                      <div>
                        <p className="text-xs text-[#b3c7be]">
                          <span className={`font-semibold ${altChar.textAccentClass}`}>
                            {alt.characterName}
                          </span>{' '}
                          · {alt.giftTitle}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#e6dfd1]">
                          {alt.whyWinningGiftBeatsIt}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl p-6 sm:p-7 workshop-glass lg:col-span-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#f6f2e8]">
                  Santa&apos;s Presentation Tips
                </h3>
                <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#e6dfd1]">
                  {verdict.giftingTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#dab358]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5">
                <p className="text-xs text-[#b3c7be]">
                  Prices are AI-generated typical ranges, not verified live store
                  listings.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    stop();
                    onProceedToShare();
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <span>Copy, Save &amp; Compare All Three Suggestions</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Live Product Finder (Search Grounding) */}
          <section className="rounded-2xl p-6 sm:p-7 workshop-glass">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#f6f2e8]">
                  Live Product Finder
                </h3>
                <p className="mt-1 text-xs text-[#b3c7be]">
                  Search Google for real products and current listings matching{' '}
                  <span className="text-[#f6f2e8]">{verdict.selectedGift}</span>
                </p>
              </div>

              <button
                type="button"
                disabled={isSearchingProducts}
                onClick={onSearchProducts}
                className="inline-flex items-center gap-2 self-start rounded-xl border border-[#dab358]/40 bg-[#dab358]/15 px-5 py-2.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer sm:self-center"
              >
                <Search className="h-3.5 w-3.5" />
                <span>
                  {isSearchingProducts
                    ? 'Searching Live Web...'
                    : groundedProducts
                      ? 'Refresh Product Links'
                      : 'Find Real Options'}
                </span>
              </button>
            </div>

            {productSearchError && (
              <p className="mt-4 text-xs text-rose-300">{productSearchError}</p>
            )}

            {groundedProducts && (
              <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
                {groundedProducts.summary && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#e6dfd1]">
                    {groundedProducts.summary}
                  </p>
                )}

                {groundedProducts.sources.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-[#f0cf7b]">
                      {groundedProducts.mode === 'smart_search_guide'
                        ? 'Direct Storefront Search Links'
                        : 'Grounded Web Sources'}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {groundedProducts.sources
                        .filter((src) => isSafeHttpUrl(src.url))
                        .map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#04110c]/70 px-3.5 py-2.5 text-xs text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 hover:text-[#f0cf7b]"
                          >
                            <span className="truncate">{src.title}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#f0cf7b]" />
                          </a>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <GiftPersonalizeStudio
            recipient={recipient}
            selectedGift={verdict.selectedGift}
            plan={customPersonalization}
            isLoading={isPersonalizing}
            error={personalizeError}
            onGenerate={onGeneratePersonalization}
            onUpdatePlan={onUpdatePersonalization}
          />

          <WorkshopExtrasSection
            selectedGift={verdict.selectedGift}
            wrappingPlan={wrappingPlan}
            isWrappingLoading={isWrappingLoading}
            wrappingError={wrappingError}
            onGenerateWrapping={onGenerateWrapping}
            duoBundle={duoBundle}
            isDuoLoading={isDuoLoading}
            duoError={duoError}
            onGenerateDuo={onGenerateDuo}
          />
        </motion.div>
      )}
    </div>
  );
}
