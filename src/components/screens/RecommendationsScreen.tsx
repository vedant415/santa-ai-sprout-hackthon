import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  Minus,
  RotateCcw,
  Star,
  ThumbsDown,
  ThumbsUp,
  Users,
} from 'lucide-react';
import type {
  ElfId,
  ElfReaction,
  ElfRecommendation,
  GroupVoteSession,
  RecipientProfile,
} from '../../types/workshop';
import { ELF_PROFILES, getMysteryElfLabel } from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';
import { GroupVotePanel } from '../GroupVotePanel';

interface RecommendationsScreenProps {
  recipient: RecipientProfile;
  recommendations: ElfRecommendation[];
  isLoading: boolean;
  error: string | null;
  rerollingElfId: ElfId | null;
  rerollError: string | null;
  elfReactions: Partial<Record<ElfId, ElfReaction>>;
  isBlindMode: boolean;
  blindOrder: ElfId[];
  groupSession: GroupVoteSession | null;
  isCreatingSession: boolean;
  sessionError: string | null;
  userVotedElfId: ElfId | null;
  isVoting: boolean;
  onBackToForm: () => void;
  onStartDebate: () => void;
  onRetry: () => void;
  onAskElvesAgain: () => void;
  onRerollElf: (elfId: ElfId) => void;
  onReactElf: (elfId: ElfId, reaction: ElfReaction) => void;
  onToggleBlindMode: () => void;
  onCreateGroupVote: () => void;
  onCastGroupVote: (elfId: ElfId) => void;
  onRefreshGroupVote: () => void;
  onSantaBreakTie: () => void;
}

export function RecommendationsScreen({
  recipient,
  recommendations,
  isLoading,
  error,
  rerollingElfId,
  rerollError,
  elfReactions,
  isBlindMode,
  blindOrder,
  groupSession,
  isCreatingSession,
  sessionError,
  userVotedElfId,
  isVoting,
  onBackToForm,
  onStartDebate,
  onRetry,
  onAskElvesAgain,
  onRerollElf,
  onReactElf,
  onToggleBlindMode,
  onCreateGroupVote,
  onCastGroupVote,
  onRefreshGroupVote,
  onSantaBreakTie,
}: RecommendationsScreenProps) {
  const orderedRecommendations = isBlindMode
    ? [...recommendations].sort(
        (a, b) => blindOrder.indexOf(a.elfId) - blindOrder.indexOf(b.elfId)
      )
    : recommendations;
  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#f0cf7b]">
            Step 02 · Independent Elf Proposals
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Three Gifts for {recipient.recipientName}
          </h1>
          <p className="mt-2 text-sm text-[#b3c7be]">
            {[
              `Age ${recipient.recipientAge}`,
              recipient.relationship,
              recipient.occasion,
              `Budget ${recipient.budget} ${recipient.currency}`,
            ].join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {recommendations.length === 3 && !isLoading && (
            <button
              type="button"
              onClick={onToggleBlindMode}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isBlindMode
                  ? 'border-[#dab358] bg-[#dab358]/20 text-[#f0cf7b]'
                  : 'border-white/15 text-[#b3c7be] hover:border-[#dab358]/45 hover:text-[#f6f2e8]'
              }`}
            >
              {isBlindMode ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Blind Mode: On</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Blind Pitch Mode</span>
                </>
              )}
            </button>
          )}
          {!groupSession && recommendations.length === 3 && !isLoading && (
            <button
              type="button"
              disabled={isCreatingSession}
              onClick={onCreateGroupVote}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/10 px-4 py-2.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <Users className="h-3.5 w-3.5" />
              <span>
                {isCreatingSession ? 'Opening Vote...' : 'Group Gift Vote'}
              </span>
            </button>
          )}
          {recommendations.length === 3 && !isLoading && (
            <button
              type="button"
              onClick={onAskElvesAgain}
              disabled={rerollingElfId !== null}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 hover:text-[#f0cf7b] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ask the Elves Again</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToForm}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Edit Brief</span>
          </button>
          <button
            type="button"
            onClick={onStartDebate}
            disabled={isLoading || recommendations.length < 3}
            className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-2.5 text-xs font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <span>Open Elf Debate</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Reroll Error */}
      {rerollError && !error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-sm text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{rerollError}</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-rose-400/40 bg-rose-950/50 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
            <div>
              <p className="text-sm font-semibold text-rose-100">
                Could not generate elf recommendations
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
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((slot) => (
            <div
              key={slot}
              className="animate-pulse rounded-2xl p-6 workshop-glass"
            >
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 rounded bg-white/10" />
                  <div className="h-3 w-40 rounded bg-white/10" />
                </div>
              </div>
              <div className="mt-6 h-6 w-3/4 rounded bg-white/10" />
              <div className="mt-3 h-4 w-1/3 rounded bg-white/10" />
              <div className="mt-6 space-y-2">
                <div className="h-3 w-full rounded bg-white/10" />
                <div className="h-3 w-5/6 rounded bg-white/10" />
                <div className="h-3 w-4/6 rounded bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Three Distinct Character Cards */}
      {!isLoading && recommendations.length > 0 && (
        <>
          {isBlindMode && (
            <div className="mt-6 rounded-xl border border-[#dab358]/35 bg-[#dab358]/10 px-4 py-3 text-xs leading-relaxed text-[#f0cf7b]">
              Blind Pitch Mode is active: elf identities are shuffled and hidden
              so you can judge and debate purely on the gift ideas. Santa will
              unmask everyone at the final verdict.
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {orderedRecommendations.map((rec, idx) => {
              const char = ELF_PROFILES[rec.elfId];
              const mystery = getMysteryElfLabel(rec.elfId, blindOrder);
              const reaction = elfReactions[rec.elfId];
              const displayName = isBlindMode ? mystery.title : rec.characterName;
              const displaySub = isBlindMode
                ? 'Identity hidden until verdict'
                : rec.personality;

              return (
                <motion.article
                  key={rec.elfId}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ y: -5 }}
                  transition={{
                    duration: 0.36,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                    layout: { type: 'spring', stiffness: 320, damping: 28 },
                  }}
                  className={`flex flex-col justify-between rounded-2xl p-6 transition-colors sm:p-7 workshop-glass ${
                    reaction === 'favorite'
                      ? 'border-[#dab358]/75 bg-[#103326]/80 shadow-[0_0_24px_rgba(218,179,88,0.16)]'
                      : isBlindMode
                        ? 'border-white/15 hover:border-[#dab358]/45'
                        : `${char.subtleBorderClass} hover:border-[#dab358]/45`
                  }`}
                >
                  <div>
                    {/* Character Header */}
                    <div className="flex items-center gap-4 border-b border-white/10 pb-5">
                      {isBlindMode ? (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#dab358]/45 bg-[#04110c]/85 text-[#f0cf7b]">
                          <HelpCircle className="h-7 w-7" />
                        </div>
                      ) : (
                        <PortraitAvatar
                          src={char.imagePath}
                          alt={rec.characterName}
                          fallbackLabel={char.givenName}
                          className="h-16 w-16 rounded-xl border border-white/15 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-medium ${
                            isBlindMode ? 'text-[#f0cf7b]' : char.textAccentClass
                          }`}
                        >
                          {isBlindMode ? 'Blind Pitch' : char.roleTitle}
                        </p>
                        <h2 className="mt-0.5 font-display text-xl font-semibold text-[#f6f2e8]">
                          {displayName}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#b3c7be]">
                          {displaySub}
                        </p>
                      </div>
                    </div>

                    {/* Gift Title & Price */}
                    <div className="mt-5">
                      <p className="text-xs font-medium text-[#b3c7be]">
                        Recommended Gift
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold leading-snug text-[#f6f2e8]">
                        {rec.giftRecommendation}
                      </h3>
                      <div className="mt-2.5 flex items-baseline gap-2 text-sm">
                        <span className="text-xs text-[#b3c7be]">
                          Estimated price:
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#f0cf7b]">
                          {rec.estimatedPrice}
                        </span>
                      </div>
                    </div>

                    {/* Pitch & Reasoning */}
                    <p className="mt-4 text-sm italic leading-relaxed text-[#e6dfd1]">
                      &ldquo;{rec.openingPitch}&rdquo;
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#b3c7be]">
                      {rec.reasoning}
                    </p>

                    {rec.personalizationIdea && (
                      <div className="mt-4 rounded-xl border border-[#dab358]/25 bg-[#04110c]/60 px-3.5 py-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#f0cf7b]">
                          Personalized Touch
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#e6dfd1]">
                          {rec.personalizationIdea}
                        </p>
                      </div>
                    )}

                    {/* Advantages */}
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <h4 className="text-xs font-semibold tracking-wide text-emerald-300">
                        Advantages
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm text-[#f6f2e8]">
                        {rec.advantages.map((adv, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span>{adv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Potential Disadvantages + Veto Re-roll */}
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <h4 className="text-xs font-semibold tracking-wide text-amber-300">
                      Potential Disadvantages
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#b3c7be]">
                      {rec.potentialDisadvantages.map((dis, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <Minus className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          <span>{dis}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        disabled={rerollingElfId !== null}
                        onClick={() => onRerollElf(rec.elfId)}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#b3c7be] transition-colors hover:border-[#dab358]/50 hover:text-[#f6f2e8] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw
                          className={`h-3.5 w-3.5 ${
                            rerollingElfId === rec.elfId ? 'animate-spin text-[#f0cf7b]' : ''
                          }`}
                        />
                        <span>
                          {rerollingElfId === rec.elfId
                            ? 'Rethinking Gift...'
                            : 'New Idea (Veto)'}
                        </span>
                      </button>

                      <div
                        className="flex items-center gap-1.5"
                        role="group"
                        aria-label={`React to ${displayName}`}
                      >
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          onClick={() => onReactElf(rec.elfId, 'favorite')}
                          title="Star as Favorite"
                          aria-label={`Star ${displayName} as favorite`}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            reaction === 'favorite'
                              ? 'border-[#dab358] bg-[#dab358]/25 text-[#f0cf7b]'
                              : 'border-white/12 text-[#b3c7be] hover:border-[#dab358]/40 hover:text-[#f0cf7b]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              reaction === 'favorite' ? 'fill-[#f0cf7b]' : ''
                            }`}
                          />
                          <span>{reaction === 'favorite' ? 'Starred' : 'Star'}</span>
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => onReactElf(rec.elfId, 'up')}
                          title="Thumbs Up"
                          aria-label={`Thumbs up ${rec.characterName}`}
                          className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
                            reaction === 'up'
                              ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/12 text-[#b3c7be] hover:border-emerald-400/40 hover:text-emerald-200'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onReactElf(rec.elfId, 'down')}
                          title="Thumbs Down"
                          aria-label={`Thumbs down ${rec.characterName}`}
                          className={`rounded-lg border p-1.5 transition-colors cursor-pointer ${
                            reaction === 'down'
                              ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                              : 'border-white/12 text-[#b3c7be] hover:border-rose-400/40 hover:text-rose-200'
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl p-6 workshop-glass sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-[#b3c7be]">
              Note: Estimated prices reflect typical retail ranges for planning
              only and are not verified live store prices or availability
              guarantees.
            </p>
            <button
              type="button"
              onClick={onStartDebate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Let the Elves Debate These Picks</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {sessionError && !groupSession && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-sm text-amber-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{sessionError}</span>
            </div>
          )}

          {groupSession && (
            <GroupVotePanel
              session={groupSession}
              userVotedElfId={userVotedElfId}
              isVoting={isVoting}
              voteError={sessionError}
              onCastVote={onCastGroupVote}
              onRefreshVotes={onRefreshGroupVote}
              onLetSantaDecide={onSantaBreakTie}
            />
          )}
        </>
      )}
    </div>
  );
}
