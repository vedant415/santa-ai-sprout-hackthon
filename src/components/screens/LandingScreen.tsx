import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import {
  ORDERED_ELVES,
  SANTA_PROFILE,
  WORKSHOP_HERO_IMAGE,
} from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';
import { useWorkshopAudio } from '../../hooks/useWorkshopAudio';
import type { ElfId } from '../../types/workshop';

interface LandingScreenProps {
  onStart: () => void;
  onQuickDemo: () => void;
}

const CHARACTER_PREVIEWS: Record<
  ElfId | 'santa',
  { greeting: string; sampleIdea: string }
> = {
  practical: {
    greeting:
      'I am Alden. Give me your budget and I will find something built to last ten years, not ten minutes.',
    sampleIdea:
      'Sample Pick: Stainless Steel Stovetop Kettle (~$45) — zero plastic contact, daily utility, decade-long durability.',
  },
  sentimental: {
    greeting:
      'Hello! I am Clara. Tell me a small story about them, and I will find a gift that feels unforgettable.',
    sampleIdea:
      'Sample Pick: Custom Linen Recipe & Memory Journal (~$38) — turns shared family traditions into a keepsake.',
  },
  chaotic: {
    greeting:
      'Pippin here! Forget boring socks—let us surprise them with something wildly clever they will brag about!',
    sampleIdea:
      'Sample Pick: Mystery Espresso Bean Flight + Thermal Mood Mug (~$49) — turns Monday mornings into a tasting game.',
  },
  santa: {
    greeting:
      'Ho ho ho! Once the elves finish arguing, I check your budget, weigh every clue, and pick the true winner.',
    sampleIdea:
      'Santa’s Rule: The best gift balances personal meaning, honest daily use, and a joyful unwrap.',
  },
};

const WORKFLOW_STEPS = [
  {
    index: '01.',
    title: 'Share the Recipient Brief',
    description:
      'Enter their age, interests, occasion, budget, and personal quirks so every elf works from the exact same facts.',
  },
  {
    index: '02.',
    title: 'Compare & Spark a Debate',
    description:
      'Three distinct AI specialists propose independent gifts, then challenge each other live on value, meaning, and originality.',
  },
  {
    index: '03.',
    title: "Receive Santa's Final Decision",
    description:
      'Santa weighs every argument against your budget and selects one clear winner—explaining why it beats the rest.',
  },
];

export function LandingScreen({ onStart, onQuickDemo }: LandingScreenProps) {
  const { playingId, loadingId, speak, stop } = useWorkshopAudio();
  const [expandedPreviewId, setExpandedPreviewId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-10 pb-20 sm:px-6 lg:px-8 lg:pt-14">
      {/* Hero Section: 2-column balanced split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between rounded-2xl p-7 sm:p-10 workshop-glass-elevated lg:col-span-6"
        >
          <div>
            <p className="text-xs font-medium tracking-wide text-[#f0cf7b]">
              Santa&apos;s Workshop AI · Holiday Gift Advisory
            </p>
            <h1
              className="mt-4 font-display font-semibold tracking-tight text-[#f6f2e8] leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Three Elves. Three Opinions. One Perfect Gift.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#b3c7be]">
              Stop scrolling endless gift lists. Brief our workshop council once
              and watch three independent AI specialists pitch, debate, and
              defend their ideas before Santa delivers one decisive choice for
              your budget.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-[#dab358]/15 pt-6">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                stop();
                onStart();
              }}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-colors duration-150 hover:bg-[#f0cf7b] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Finding Gifts</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                stop();
                onQuickDemo();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/10 px-4 py-3.5 text-sm font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Try Instant Demo</span>
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-[300px] overflow-hidden rounded-2xl border border-[#dab358]/20 lg:col-span-6"
        >
          <PortraitAvatar
            src={WORKSHOP_HERO_IMAGE}
            alt="Warm candlelit Nordic Christmas workshop interior with wrapped gifts and falling snow outside tall windows"
            fallbackLabel="Santa's Workshop"
            className="h-full w-full lg:min-h-[430px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#051610]/90 via-[#051610]/20 to-transparent"
          />
          <div className="absolute right-0 bottom-0 left-0 p-6 sm:p-8">
            <p className="text-xs font-medium text-[#f0cf7b]">
              North Pole Atelier · Council Table
            </p>
            <p className="mt-1 font-display text-xl font-medium text-[#f6f2e8]">
              Crafted reasoning over generic wishlists
            </p>
          </div>
        </motion.div>
      </section>

      {/* Meet the Council */}
      <section className="mt-16 sm:mt-20">
        <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#f0cf7b]">
              The Workshop Council
            </p>
            <h2
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#f6f2e8] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              Meet the Three Elves—and the Final Judge
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#b3c7be]">
            Tap any character below to hear their workshop greeting or inspect a
            sample gift philosophy before you begin.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {[...ORDERED_ELVES, SANTA_PROFILE].map((char, idx) => {
            const charId = char.id as ElfId | 'santa';
            const preview = CHARACTER_PREVIEWS[charId];
            const isExpanded = expandedPreviewId === charId;
            const isPlaying = playingId === `intro-${charId}`;
            const isLoadingVoice = loadingId === `intro-${charId}`;

            return (
              <motion.article
                key={char.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{
                  duration: 0.35,
                  delay: 0.08 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl transition-colors workshop-glass ${
                  isPlaying
                    ? 'border-[#dab358] bg-[#103326]/90 shadow-[0_0_28px_rgba(218,179,88,0.22)]'
                    : `${char.subtleBorderClass} hover:border-[#dab358]/50 hover:shadow-[0_14px_34px_rgba(0,0,0,0.32)]`
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden border-b border-white/10">
                  <PortraitAvatar
                    src={char.imagePath}
                    alt={`${char.name} portrait`}
                    fallbackLabel={char.name}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                  {isPlaying && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-[#051610]/90 px-2.5 py-1.5 text-xs font-semibold text-[#f0cf7b] border border-[#dab358]/40"
                    >
                      <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                        <span className="h-2 w-0.5 animate-pulse rounded-full bg-[#f0cf7b]" />
                        <span className="h-3 w-0.5 animate-pulse rounded-full bg-[#f0cf7b] [animation-delay:120ms]" />
                        <span className="h-1.5 w-0.5 animate-pulse rounded-full bg-[#f0cf7b] [animation-delay:240ms]" />
                      </span>
                      <span>Speaking</span>
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className={`text-xs font-medium ${char.textAccentClass}`}>
                      {char.roleTitle}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[#f6f2e8]">
                      {char.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#b3c7be]">
                      {char.personality}
                    </p>

                    <AnimatePresence mode="wait">
                      <motion.p
                        key={isExpanded ? 'sample' : 'motto'}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="mt-4 text-sm leading-relaxed text-[#e6dfd1]"
                      >
                        {isExpanded ? preview.sampleIdea : `“${char.motto}”`}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                    <div className="text-xs leading-relaxed text-[#b3c7be]">
                      {char.focusAreas.join(' · ')}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isLoadingVoice}
                        onClick={() =>
                          speak(`intro-${charId}`, charId, preview.greeting)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#dab358]/35 bg-[#dab358]/10 px-2.5 py-1.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-50 cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Square className="h-3 w-3" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2
                              className={`h-3 w-3 ${isLoadingVoice ? 'animate-pulse' : ''}`}
                            />
                            <span>
                              {isLoadingVoice ? 'Loading...' : 'Hear Greeting'}
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPreviewId(isExpanded ? null : charId)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-[#b3c7be] transition-colors hover:border-[#dab358]/40 hover:text-[#f6f2e8] cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3 text-[#f0cf7b]" />
                        <span>{isExpanded ? 'Show Motto' : 'Sample Pick'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Three-Step Process */}
      <section className="mt-16 rounded-2xl p-7 sm:mt-20 sm:p-10 workshop-glass">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#f0cf7b]">How It Works</p>
            <h2
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#f6f2e8] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              From blank brief to wrapped verdict in three steps
            </h2>
            <button
              type="button"
              onClick={onStart}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-3 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Start Finding Gifts</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.index}
                className="flex flex-col border-t border-[#dab358]/20 pt-5"
              >
                <span className="font-mono-tabular text-xs font-semibold text-[#f0cf7b]">
                  {step.index}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#f6f2e8]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#b3c7be]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
