import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  DebateReactionTag,
  DebateTurn,
  ElfId,
  ElfRecommendation,
  PriorityWeights,
  RecipientProfile,
} from '../../types/workshop';
import {
  ELF_PROFILES,
  ORDERED_ELVES,
  getMysteryElfLabel,
} from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';
import { useWorkshopAudio } from '../../hooks/useWorkshopAudio';

interface DebateScreenProps {
  recipient: RecipientProfile;
  recommendations: ElfRecommendation[];
  transcript: DebateTurn[];
  activeSpeakerId: ElfId | null;
  isStreaming: boolean;
  error: string | null;
  isBlindMode: boolean;
  blindOrder: ElfId[];
  priorityWeights: PriorityWeights;
  onChangePriorityWeights: (weights: PriorityWeights) => void;
  onToggleBlindMode: () => void;
  onBackToPicks: () => void;
  onAskChallenge: (question: string, targetElfId?: ElfId | 'all') => void;
  onRetryDebate: () => void;
  onSummonSanta: () => void;
}

const QUICK_CHALLENGES = [
  'Be honest—will this sit in a drawer by February?',
  'Can you blend two of your ideas into one killer gift?',
  'How would you personalize this so it hits harder?',
  'Wait—does this still fit the budget after shipping?',
];

const TURN_REACTIONS: DebateReactionTag[] = [
  'Good point',
  'Too pricey',
  'Too risky',
];

export function DebateScreen({
  recipient,
  recommendations,
  transcript,
  activeSpeakerId,
  isStreaming,
  error,
  isBlindMode,
  blindOrder,
  priorityWeights,
  onChangePriorityWeights,
  onToggleBlindMode,
  onBackToPicks,
  onAskChallenge,
  onRetryDebate,
  onSummonSanta,
}: DebateScreenProps) {
  const [challengeInput, setChallengeInput] = useState('');
  const [targetElfId, setTargetElfId] = useState<ElfId | 'all'>('all');
  const [turnReactions, setTurnReactions] = useState<
    Record<string, DebateReactionTag>
  >({});
  const {
    playingId,
    loadingId,
    isQueuePlaying,
    audioError,
    speak,
    playQueue,
    stop,
  } = useWorkshopAudio();

  const handleSubmitChallenge = (e: FormEvent) => {
    e.preventDefault();
    const q = challengeInput.trim();
    if (!q || isStreaming) return;
    setChallengeInput('');
    onAskChallenge(q, targetElfId);
  };

  const handleTurnReaction = (
    turn: DebateTurn,
    tag: DebateReactionTag
  ) => {
    setTurnReactions((prev) => {
      if (prev[turn.id] === tag) {
        const next = { ...prev };
        delete next[turn.id];
        return next;
      }
      return { ...prev, [turn.id]: tag };
    });
  };

  const getRecForElf = (id: ElfId) =>
    recommendations.find((r) => r.elfId === id);

  const stageElves = isBlindMode
    ? blindOrder.map((id) => ELF_PROFILES[id])
    : ORDERED_ELVES;

  const getSpeakerDisplayName = (elfId: ElfId, fallbackName: string) =>
    isBlindMode ? getMysteryElfLabel(elfId, blindOrder).title : fallbackName;

  const getSpeakerShortTag = (elfId: ElfId) =>
    isBlindMode
      ? getMysteryElfLabel(elfId, blindOrder).shortTag
      : ELF_PROFILES[elfId].givenName;

  const totalWeight =
    priorityWeights.utility + priorityWeights.meaning + priorityWeights.surprise || 1;
  const utilityPct = Math.round((priorityWeights.utility / totalWeight) * 100);
  const meaningPct = Math.round((priorityWeights.meaning / totalWeight) * 100);
  const surprisePct = Math.max(0, 100 - utilityPct - meaningPct);

  const playingTurn = transcript.find((t) => t.id === playingId);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#f0cf7b]">
            Step 03 · Live Council Debate
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            The Elves Debate {recipient.recipientName}&apos;s Gift
          </h1>
          <p className="mt-2 text-sm text-[#b3c7be]">
            Budget {recipient.budget} {recipient.currency} · {recipient.occasion}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleBlindMode}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
                <span>Blind Mode</span>
              </>
            )}
          </button>
          {transcript.length > 0 && (
            <button
              type="button"
              disabled={isStreaming}
              onClick={() => playQueue(transcript)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/10 px-4 py-2.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isQueuePlaying ? (
                <>
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop Voice</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Play Debate Audio</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              stop();
              onBackToPicks();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Elf Picks</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stop();
              onSummonSanta();
            }}
            disabled={isStreaming || transcript.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-2.5 text-xs font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <span>Summon Santa&apos;s Verdict</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Three Speaker Cards Overview (Animated Round-Table Stage) */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {stageElves.map((elf) => {
          const elfId = elf.id as ElfId;
          const isStreamingThis = activeSpeakerId === elfId;
          const isAudioThis = playingTurn?.elfId === elfId;
          const isActive = isStreamingThis || isAudioThis;
          const rec = getRecForElf(elfId);
          const stageName = getSpeakerDisplayName(elfId, elf.name);

          return (
            <motion.div
              key={elf.id}
              animate={{
                y: isActive ? -4 : 0,
                scale: isActive ? 1.015 : 1,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className={`flex items-center gap-4 rounded-2xl p-4 transition-colors duration-200 workshop-glass ${
                isActive
                  ? 'border-[#dab358] bg-[#12382a]/90 shadow-[0_0_24px_rgba(218,179,88,0.22)]'
                  : isBlindMode
                    ? 'border-white/15'
                    : elf.subtleBorderClass
              }`}
            >
              {isBlindMode ? (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#dab358]/40 bg-[#04110c]/85 text-[#f0cf7b]">
                  <HelpCircle className="h-6 w-6" />
                </div>
              ) : (
                <PortraitAvatar
                  src={elf.imagePath}
                  alt={elf.name}
                  fallbackLabel={elf.givenName}
                  className="h-14 w-14 rounded-xl border border-white/15 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-xs font-medium ${
                      isBlindMode ? 'text-[#f0cf7b]' : elf.textAccentClass
                    }`}
                  >
                    {stageName}
                  </p>
                  {isActive && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f0cf7b]">
                      <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                        <span className="h-2 w-0.5 animate-pulse rounded-full bg-[#f0cf7b]" />
                        <span className="h-3 w-0.5 animate-pulse rounded-full bg-[#f0cf7b] [animation-delay:120ms]" />
                        <span className="h-1.5 w-0.5 animate-pulse rounded-full bg-[#f0cf7b] [animation-delay:240ms]" />
                      </span>
                      <span>{isAudioThis ? 'Speaking' : 'Drafting...'}</span>
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#f6f2e8]">
                  {rec?.giftRecommendation}
                </p>
                <p className="font-mono-tabular mt-0.5 text-xs text-[#b3c7be]">
                  {rec?.estimatedPrice}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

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
                The debate was interrupted
              </p>
              <p className="mt-0.5 text-sm text-rose-200/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetryDebate}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-200 px-4 py-2 text-xs font-semibold text-rose-950 transition-colors hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry Debate</span>
          </button>
        </div>
      )}

      {/* Audio Error */}
      {audioError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-xs text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{audioError}</span>
        </div>
      )}

      {/* Debate Transcript Stream */}
      <div className="mt-6 rounded-2xl p-5 sm:p-8 workshop-glass">
        <div className="space-y-5">
          <AnimatePresence initial={false}>
            {transcript.map((turn) => {
              const char = ELF_PROFILES[turn.elfId];
              const speakerDisplay = getSpeakerDisplayName(
                turn.elfId,
                turn.characterName
              );
              const speakerShort = getSpeakerShortTag(turn.elfId);
              const targetDisplay =
                turn.targetElfId && turn.targetElfId !== 'all'
                  ? getSpeakerDisplayName(
                      turn.targetElfId,
                      ELF_PROFILES[turn.targetElfId].name
                    )
                  : null;
              const isPlayingThis = playingId === turn.id;
              const isLoadingThis = loadingId === turn.id;

              return (
                <motion.div
                  key={turn.id}
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`flex items-start gap-4 rounded-xl border-b border-white/8 pb-5 transition-colors last:border-b-0 last:pb-0 ${
                    isPlayingThis ? 'bg-[#dab358]/8 p-3' : ''
                  }`}
                >
                  {isBlindMode ? (
                    <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dab358]/35 bg-[#04110c]/85 text-[#f0cf7b]">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                  ) : (
                    <PortraitAvatar
                      src={char.imagePath}
                      alt={turn.characterName}
                      fallbackLabel={char.givenName}
                      className="mt-0.5 h-11 w-11 rounded-xl border border-white/15 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isBlindMode ? 'text-[#f0cf7b]' : char.textAccentClass
                          }`}
                        >
                          {speakerDisplay}
                        </span>
                        <span aria-hidden="true" className="text-[#b3c7be]/50">
                          ·
                        </span>
                        <span className="text-[#b3c7be]">{turn.toneTag}</span>
                        {targetDisplay && (
                          <>
                            <span aria-hidden="true" className="text-[#b3c7be]/50">
                              ·
                            </span>
                            <span className="text-[#b3c7be]/80">
                              Replying to {targetDisplay}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true" className="text-[#b3c7be]/50">
                          ·
                        </span>
                        <span className="font-mono-tabular text-[#b3c7be]/70">
                          Round {turn.round}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => speak(turn.id, turn.elfId, turn.message)}
                        disabled={isLoadingThis}
                        aria-label={`Play voice for ${speakerDisplay}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#b3c7be] transition-colors hover:border-[#dab358]/50 hover:text-[#f0cf7b] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                      >
                        {isPlayingThis ? (
                          <>
                            <Square className="h-3 w-3 text-[#f0cf7b]" />
                            <span className="text-[#f0cf7b]">Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2
                              className={`h-3 w-3 ${isLoadingThis ? 'animate-pulse text-[#f0cf7b]' : ''}`}
                            />
                            <span>{isLoadingThis ? 'Loading...' : 'Listen'}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#f6f2e8] sm:text-[15px]">
                      {turn.message}
                    </p>

                    {/* Quick Audience Reaction Chips */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {TURN_REACTIONS.map((tag) => {
                        const selected = turnReactions[turn.id] === tag;
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleTurnReaction(turn, tag)}
                            className={`rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#dab358]/60 bg-[#dab358]/20 text-[#f0cf7b]'
                                : 'border-white/10 text-[#b3c7be]/80 hover:border-white/25 hover:text-[#f6f2e8]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                      {(turnReactions[turn.id] === 'Too pricey' ||
                        turnReactions[turn.id] === 'Too risky') && (
                        <button
                          type="button"
                          disabled={isStreaming}
                          onClick={() =>
                            onAskChallenge(
                              `I think ${turn.characterName}'s point is ${turnReactions[turn.id].toLowerCase()}. Defend or adjust your case!`,
                              turn.elfId
                            )
                          }
                          className="rounded-md border border-[#dab358]/40 bg-[#dab358]/10 px-2.5 py-1 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-45 cursor-pointer"
                        >
                          Press {speakerShort} on this
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Active Typing / Preparing Row */}
          {isStreaming && (
            <div className="flex items-center gap-4 pt-2">
              {activeSpeakerId ? (
                <>
                  {isBlindMode ? (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dab358]/40 bg-[#04110c]/85 text-[#f0cf7b]">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                  ) : (
                    <PortraitAvatar
                      src={ELF_PROFILES[activeSpeakerId].imagePath}
                      alt={ELF_PROFILES[activeSpeakerId].name}
                      fallbackLabel={ELF_PROFILES[activeSpeakerId].givenName}
                      className="h-11 w-11 rounded-xl border border-[#dab358]/40 shrink-0"
                    />
                  )}
                  <div className="text-sm text-[#b3c7be]">
                    <span
                      className={`font-semibold ${
                        isBlindMode
                          ? 'text-[#f0cf7b]'
                          : ELF_PROFILES[activeSpeakerId].textAccentClass
                      }`}
                    >
                      {getSpeakerDisplayName(
                        activeSpeakerId,
                        ELF_PROFILES[activeSpeakerId].name
                      )}
                    </span>{' '}
                    is preparing a rebuttal...
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3 text-sm text-[#b3c7be]">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#dab358] border-t-transparent" />
                  <span>The elves are taking their seats at the council table...</span>
                </div>
              )}
            </div>
          )}

          {transcript.length === 0 && !isStreaming && !error && (
            <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-[#b3c7be]">
              <p>The elves are ready to begin the debate.</p>
              <button
                type="button"
                onClick={onRetryDebate}
                className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-2.5 text-xs font-semibold text-[#061812] transition-colors hover:bg-[#f0cf7b] cursor-pointer"
              >
                <span>Start Debate</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Interactive User Prompt Bar + @Elf Hot-Seat Selector */}
        <div className="mt-8 border-t border-[#dab358]/20 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#f0cf7b]">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Challenge the Elves Directly</span>
            </div>
            {transcript.length > 0 && (
              <button
                type="button"
                disabled={isStreaming}
                onClick={() =>
                  onAskChallenge(
                    'Give your sharpest closing rebuttals against the other two picks before Santa decides.',
                    'all'
                  )
                }
                className="rounded-lg border border-[#dab358]/35 bg-[#dab358]/10 px-3 py-1.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-45 whitespace-nowrap cursor-pointer"
              >
                Continue Debate (Next Round)
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#b3c7be]">Put on the hot seat:</span>
            {(
              [
                { id: 'all', label: 'All Elves' },
                ...stageElves.map((elf) => {
                  const id = elf.id as ElfId;
                  return {
                    id,
                    label: isBlindMode
                      ? `@${getMysteryElfLabel(id, blindOrder).shortTag}`
                      : `@${elf.givenName} (${elf.name.replace(' Elf', '')})`,
                  };
                }),
              ] as Array<{ id: ElfId | 'all'; label: string }>
            ).map((target) => (
              <button
                key={target.id}
                type="button"
                onClick={() => setTargetElfId(target.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  targetElfId === target.id
                    ? 'border-[#dab358] bg-[#dab358]/20 text-[#f0cf7b]'
                    : 'border-white/12 text-[#b3c7be] hover:border-[#dab358]/40 hover:text-[#f6f2e8]'
                }`}
              >
                {target.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_CHALLENGES.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isStreaming}
                onClick={() => onAskChallenge(q, targetElfId)}
                className="rounded-lg border border-white/15 bg-[#04110c]/70 px-3 py-1.5 text-xs text-[#b3c7be] transition-colors hover:border-[#dab358]/50 hover:text-[#f6f2e8] disabled:opacity-45 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitChallenge} className="mt-3 flex gap-2.5">
            <input
              type="text"
              value={challengeInput}
              onChange={(e) => setChallengeInput(e.target.value)}
              disabled={isStreaming}
              placeholder={
                targetElfId === 'all'
                  ? 'Ask a follow-up question or push back on a recommendation...'
                  : `Question ${getSpeakerShortTag(targetElfId)} directly...`
              }
              className="w-full rounded-xl border border-white/15 bg-[#04110c]/85 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isStreaming || !challengeInput.trim()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/15 px-4 py-3 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Ask Elves</span>
            </button>
          </form>
        </div>
      </div>

      {/* Live Priority Mixer before Santa's Verdict */}
      <section className="mt-8 rounded-2xl p-6 sm:p-7 workshop-glass">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Santa Decision Mixer</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
              Steer What Matters Most Before Santa Rules
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { label: 'Balanced', weights: { utility: 50, meaning: 50, surprise: 50 } },
                { label: 'Max Utility', weights: { utility: 90, meaning: 45, surprise: 20 } },
                { label: 'All Heart', weights: { utility: 35, meaning: 95, surprise: 40 } },
                { label: 'Pure Surprise', weights: { utility: 30, meaning: 45, surprise: 95 } },
              ] as Array<{ label: string; weights: PriorityWeights }>
            ).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangePriorityWeights(preset.weights)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#b3c7be] transition-colors hover:border-[#dab358]/50 hover:text-[#f0cf7b] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {(
            [
              {
                key: 'utility',
                label: 'Everyday Utility & Value',
                accent: 'accent-emerald-400',
                pct: utilityPct,
              },
              {
                key: 'meaning',
                label: 'Emotional Meaning',
                accent: 'accent-rose-400',
                pct: meaningPct,
              },
              {
                key: 'surprise',
                label: 'Surprise & Delight',
                accent: 'accent-amber-400',
                pct: surprisePct,
              },
            ] as Array<{
              key: keyof PriorityWeights;
              label: string;
              accent: string;
              pct: number;
            }>
          ).map((axis) => (
            <div key={axis.key} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#f6f2e8]">{axis.label}</span>
                <span className="font-mono-tabular font-semibold text-[#f0cf7b]">
                  {priorityWeights[axis.key]}/100 ({axis.pct}%)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={priorityWeights[axis.key]}
                onChange={(e) =>
                  onChangePriorityWeights({
                    ...priorityWeights,
                    [axis.key]: Number(e.target.value),
                  })
                }
                aria-label={axis.label}
                className={`w-full cursor-pointer ${axis.accent}`}
              />
            </div>
          ))}
        </div>

        <div className="mt-5">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="bg-emerald-400 transition-all duration-200"
              style={{ width: `${utilityPct}%` }}
            />
            <div
              className="bg-rose-400 transition-all duration-200"
              style={{ width: `${meaningPct}%` }}
            />
            <div
              className="bg-amber-400 transition-all duration-200"
              style={{ width: `${surprisePct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[#b3c7be]">
            <span>Utility {utilityPct}%</span>
            <span>Meaning {meaningPct}%</span>
            <span>Surprise {surprisePct}%</span>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => {
            stop();
            onSummonSanta();
          }}
          disabled={isStreaming || transcript.length === 0}
          className="inline-flex items-center gap-2.5 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <span>Summon Santa&apos;s Final Decision</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
