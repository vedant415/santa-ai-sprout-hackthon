import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CouncilMode,
  CurrencyCode,
  PersonalizationStyle,
  RecipientProfile,
} from '../../types/workshop';
import { ORDERED_ELVES } from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';

interface GiftFormScreenProps {
  initialProfile: RecipientProfile;
  isLoading: boolean;
  error: string | null;
  onSubmit: (profile: RecipientProfile) => void;
  onRetry: () => void;
}

const CURRENCIES: Array<{
  code: CurrencyCode;
  label: string;
  min: number;
  max: number;
  step: number;
}> = [
  { code: 'USD', label: 'USD ($)', min: 15, max: 500, step: 5 },
  { code: 'EUR', label: 'EUR (€)', min: 15, max: 500, step: 5 },
  { code: 'GBP', label: 'GBP (£)', min: 15, max: 400, step: 5 },
  { code: 'INR', label: 'INR (₹)', min: 500, max: 25000, step: 250 },
  { code: 'CAD', label: 'CAD (C$)', min: 20, max: 600, step: 5 },
  { code: 'AUD', label: 'AUD (A$)', min: 20, max: 600, step: 5 },
  { code: 'JPY', label: 'JPY (¥)', min: 2000, max: 60000, step: 500 },
];

const RELATIONSHIP_PRESETS = [
  'Partner',
  'Best Friend',
  'Parent',
  'Sibling',
  'Colleague',
  'Child',
];

const OCCASION_PRESETS = [
  'Christmas',
  'Secret Santa',
  'Holiday Birthday',
  'Anniversary',
  'Thank You',
];

const INTEREST_SUGGESTIONS = [
  'Specialty Coffee',
  'Cooking',
  'Photography',
  'Reading',
  'Hiking',
  'Board Games',
  'Vinyl & Music',
  'Gardening',
  'Travel',
  'Minimalist Tech',
];

const PREFERENCE_OPTIONS = [
  'Practical everyday use',
  'Sentimental keepsake',
  'Memorable experience',
  'Artisan or handmade',
  'Low-clutter / compact',
  'Gourmet or consumable',
];

const VIBE_PAIRS: Array<{
  id: string;
  left: string;
  right: string;
}> = [
  { id: 'setting', left: 'Cozy Indoors', right: 'Outdoors & Active' },
  { id: 'style', left: 'Minimalist', right: 'Collector & Expressive' },
  { id: 'cadence', left: 'Daily Ritual', right: 'Special Occasion' },
  { id: 'social', left: 'Solo Unwind', right: 'Shared With Friends' },
];

const COUNCIL_MODES: Array<{ id: CouncilMode; label: string; hint: string }> = [
  {
    id: 'balanced',
    label: 'Balanced Council',
    hint: 'Equal weight on utility, sentiment & surprise',
  },
  {
    id: 'budget_first',
    label: 'Strict Budget Guard',
    hint: 'Maximizes value well within target spend',
  },
  {
    id: 'heartfelt',
    label: 'Maximum Sentiment',
    hint: 'Favors personal meaning & shared memories',
  },
  {
    id: 'surprise_me',
    label: 'Wild Surprise',
    hint: 'Favors inventive twists & unboxing delight',
  },
];

const PERSONALIZATION_STYLES: Array<{ id: PersonalizationStyle; label: string }> = [
  { id: 'engraved', label: 'Engraved Keepsake' },
  { id: 'monogrammed', label: 'Foil / Leather Monogram' },
  { id: 'custom_print', label: 'Custom Print / Label' },
  { id: 'memory_edition', label: 'Inside-Joke Edition' },
];

const DEMO_PERSONAS: Array<{ label: string; profile: RecipientProfile }> = [
  {
    label: 'Coffee & Plants · $50',
    profile: {
      recipientName: 'Maya',
      recipientAge: '26',
      relationship: 'Sibling',
      interests: ['Pour-over Coffee', 'Balcony Plants', 'Cozy Mystery Novels'],
      budget: '50',
      currency: 'USD',
      occasion: 'Christmas',
      giftPreferences: ['Practical everyday use', 'Artisan or handmade'],
      additionalInfo:
        'Recently moved into a sunny apartment with a small balcony and already owns a basic French press.',
      councilMode: 'balanced',
    },
  },
  {
    label: 'Tech & Trail Dad · $100',
    profile: {
      recipientName: 'Arthur',
      recipientAge: '58',
      relationship: 'Parent',
      interests: ['Weekend Hiking', 'Analog Watches', 'Espresso'],
      budget: '100',
      currency: 'USD',
      occasion: 'Christmas',
      giftPreferences: ['Practical everyday use', 'Low-clutter / compact'],
      additionalInfo:
        'Dislikes novelty mugs or decorative clutter; loves durable gear that lasts for years.',
      councilMode: 'budget_first',
    },
  },
  {
    label: 'Secret Santa Coworker · $25',
    profile: {
      recipientName: 'Jordan',
      recipientAge: '31',
      relationship: 'Colleague',
      interests: ['Desk Plants', 'Chai Tea', 'Trivia & Puzzles'],
      budget: '25',
      currency: 'USD',
      occasion: 'Secret Santa',
      giftPreferences: ['Gourmet or consumable', 'Low-clutter / compact'],
      additionalInfo:
        'Keep it office-appropriate, cheerful, and easy to carry home on the train.',
      councilMode: 'surprise_me',
    },
  },
];

interface ValidationErrors {
  recipientName?: string;
  recipientAge?: string;
  relationship?: string;
  interests?: string;
  budget?: string;
  occasion?: string;
}

export function GiftFormScreen({
  initialProfile,
  isLoading,
  error,
  onSubmit,
  onRetry,
}: GiftFormScreenProps) {
  const [profile, setProfile] = useState<RecipientProfile>(initialProfile);
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const [interestInput, setInterestInput] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedStep1, setSubmittedStep1] = useState(false);
  const [submittedStep2, setSubmittedStep2] = useState(false);
  const [selectedVibes, setSelectedVibes] = useState<Record<string, string>>({});

  const currencyMeta =
    CURRENCIES.find((c) => c.code === profile.currency) || CURRENCIES[0];

  const validateStep1 = (candidate: RecipientProfile): ValidationErrors => {
    const next: ValidationErrors = {};
    if (!candidate.recipientName.trim()) {
      next.recipientName = 'Enter the recipient’s name.';
    }
    const ageNum = Number(candidate.recipientAge);
    if (
      !candidate.recipientAge.trim() ||
      Number.isNaN(ageNum) ||
      ageNum < 1 ||
      ageNum > 120
    ) {
      next.recipientAge = 'Enter a valid age between 1 and 120.';
    }
    if (!candidate.relationship.trim()) {
      next.relationship = 'Select or type your relationship.';
    }
    if (candidate.interests.length === 0) {
      next.interests = 'Add at least one interest or hobby.';
    }
    if (!candidate.occasion.trim()) {
      next.occasion = 'Select or type the occasion.';
    }
    return next;
  };

  const validateAll = (candidate: RecipientProfile): ValidationErrors => {
    const next = validateStep1(candidate);
    const budgetNum = Number(candidate.budget);
    if (!candidate.budget.trim() || Number.isNaN(budgetNum) || budgetNum <= 0) {
      next.budget = 'Enter a positive budget amount.';
    }
    return next;
  };

  const updateProfile = (patch: Partial<RecipientProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    if (submittedStep2) {
      setErrors(validateAll(next));
    } else if (submittedStep1) {
      setErrors(validateStep1(next));
    }
  };

  const addInterest = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned || profile.interests.length >= 15) return;
    const exists = profile.interests.some(
      (i) => i.toLowerCase() === cleaned.toLowerCase()
    );
    if (!exists) {
      updateProfile({ interests: [...profile.interests, cleaned] });
    }
    setInterestInput('');
  };

  const removeInterest = (item: string) => {
    updateProfile({
      interests: profile.interests.filter((i) => i !== item),
    });
  };

  const togglePreference = (pref: string) => {
    const exists = profile.giftPreferences.includes(pref);
    updateProfile({
      giftPreferences: exists
        ? profile.giftPreferences.filter((p) => p !== pref)
        : [...profile.giftPreferences, pref],
    });
  };

  const handleToggleVibe = (pairId: string, chosenLabel: string) => {
    const current = selectedVibes[pairId];
    const nextMap = { ...selectedVibes };
    if (current === chosenLabel) {
      delete nextMap[pairId];
    } else {
      nextMap[pairId] = chosenLabel;
    }
    setSelectedVibes(nextMap);
  };

  const handleInterestKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addInterest(interestInput);
    }
  };

  const handleNextStep = () => {
    setSubmittedStep1(true);
    const stepErrors = validateStep1(profile);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;
    if (!profile.budget.trim()) {
      const defaultBudget =
        profile.currency === 'INR'
          ? '2500'
          : profile.currency === 'JPY'
            ? '8000'
            : '60';
      setProfile((prev) => ({ ...prev, budget: defaultBudget }));
    }
    setFormStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formStep === 1) {
      handleNextStep();
      return;
    }
    setSubmittedStep2(true);
    const nextErrors = validateAll(profile);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const vibeList = Object.values(selectedVibes);
    const mergedPrefs = Array.from(
      new Set([...profile.giftPreferences, ...vibeList])
    ).slice(0, 10);

    onSubmit({
      ...profile,
      giftPreferences: mergedPrefs,
    });
  };

  const handleLoadPersona = (sample: RecipientProfile) => {
    setProfile(sample);
    setSelectedVibes({});
    setErrors({});
    setSubmittedStep1(false);
    setSubmittedStep2(false);
  };

  const numericBudget = Number(profile.budget) || currencyMeta.min;
  const clampedSliderVal = Math.min(
    currencyMeta.max,
    Math.max(currencyMeta.min, numericBudget)
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-[#f0cf7b]">
            Step 01 · Recipient Dossier ({formStep} of 2)
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Tell the Workshop Who You&apos;re Shopping For
          </h1>
        </div>

        {/* 1-Click Quick-Fill Demo Personas */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 text-xs text-[#b3c7be] mr-1">
            <Sparkles className="h-3.5 w-3.5 text-[#f0cf7b]" />
            <span>Quick Fill:</span>
          </span>
          {DEMO_PERSONAS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleLoadPersona(preset.profile)}
              disabled={isLoading}
              className="rounded-lg border border-[#dab358]/30 bg-[#dab358]/8 px-3 py-1.5 text-xs font-medium text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Step Progress Tabs */}
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setFormStep(1)}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            formStep === 1
              ? 'border-[#dab358] bg-[#dab358]/15 text-[#f0cf7b]'
              : 'border-white/12 bg-[#04110c]/60 text-[#b3c7be] hover:text-[#f6f2e8]'
          }`}
        >
          <span className="font-mono-tabular">01</span>
          <span>Who &amp; Interests</span>
        </button>
        <span aria-hidden="true" className="h-px w-6 bg-white/15" />
        <button
          type="button"
          onClick={() => {
            if (formStep === 1) {
              handleNextStep();
            }
          }}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            formStep === 2
              ? 'border-[#dab358] bg-[#dab358]/15 text-[#f0cf7b]'
              : 'border-white/12 bg-[#04110c]/60 text-[#b3c7be] hover:text-[#f6f2e8]'
          }`}
        >
          <span className="font-mono-tabular">02</span>
          <span>Budget, Vibes &amp; Council Strategy</span>
        </button>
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
                Unable to reach the Workshop Elves
              </p>
              <p className="mt-0.5 text-sm text-rose-200/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            disabled={isLoading}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-rose-200 px-4 py-2 text-xs font-semibold text-rose-950 transition-colors hover:bg-white whitespace-nowrap shrink-0 cursor-pointer sm:self-center"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl p-6 sm:p-8 workshop-glass lg:col-span-8"
        >
          <AnimatePresence mode="wait">
            {formStep === 1 ? (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-7"
              >
                {/* Row 1: Name & Age */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="recipientName"
                      className="block text-sm font-medium text-[#f6f2e8]"
                    >
                      Recipient Name <span className="text-[#f0cf7b]">*</span>
                    </label>
                    <input
                      id="recipientName"
                      type="text"
                      value={profile.recipientName}
                      onChange={(e) =>
                        updateProfile({ recipientName: e.target.value })
                      }
                      placeholder="e.g., Maya, Uncle Arthur, Jordan"
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 transition-colors focus:border-[#dab358] focus:outline-none"
                    />
                    {errors.recipientName && (
                      <p className="mt-1.5 text-xs text-rose-300">
                        {errors.recipientName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recipientAge"
                      className="block text-sm font-medium text-[#f6f2e8]"
                    >
                      Recipient Age <span className="text-[#f0cf7b]">*</span>
                    </label>
                    <input
                      id="recipientAge"
                      type="number"
                      min={1}
                      max={120}
                      value={profile.recipientAge}
                      onChange={(e) =>
                        updateProfile({ recipientAge: e.target.value })
                      }
                      placeholder="29"
                      className="font-mono-tabular mt-2 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 transition-colors focus:border-[#dab358] focus:outline-none"
                    />
                    {errors.recipientAge && (
                      <p className="mt-1.5 text-xs text-rose-300">
                        {errors.recipientAge}
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 2: Relationship */}
                <div>
                  <label
                    htmlFor="relationship"
                    className="block text-sm font-medium text-[#f6f2e8]"
                  >
                    Relationship With You <span className="text-[#f0cf7b]">*</span>
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {RELATIONSHIP_PRESETS.map((rel) => {
                      const active = profile.relationship === rel;
                      return (
                        <button
                          key={rel}
                          type="button"
                          onClick={() => updateProfile({ relationship: rel })}
                          className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#dab358] text-[#061812]'
                              : 'border border-white/15 bg-[#04110c]/60 text-[#b3c7be] hover:border-[#dab358]/50 hover:text-[#f6f2e8]'
                          }`}
                        >
                          {rel}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="relationship"
                    type="text"
                    value={profile.relationship}
                    onChange={(e) =>
                      updateProfile({ relationship: e.target.value })
                    }
                    placeholder="Or type a custom relationship (e.g., Mentor, Grandmother, Roommate)"
                    className="mt-3 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 transition-colors focus:border-[#dab358] focus:outline-none"
                  />
                  {errors.relationship && (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {errors.relationship}
                    </p>
                  )}
                </div>

                {/* Row 3: Occasion */}
                <div>
                  <label
                    htmlFor="occasion"
                    className="block text-sm font-medium text-[#f6f2e8]"
                  >
                    Occasion <span className="text-[#f0cf7b]">*</span>
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {OCCASION_PRESETS.map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => updateProfile({ occasion: occ })}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          profile.occasion === occ
                            ? 'bg-[#dab358] text-[#061812]'
                            : 'border border-white/15 bg-[#04110c]/60 text-[#b3c7be] hover:border-[#dab358]/50 hover:text-[#f6f2e8]'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                  <input
                    id="occasion"
                    type="text"
                    value={profile.occasion}
                    onChange={(e) => updateProfile({ occasion: e.target.value })}
                    placeholder="Or type a custom occasion..."
                    className="mt-3 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none"
                  />
                  {errors.occasion && (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {errors.occasion}
                    </p>
                  )}
                </div>

                {/* Row 4: Interests */}
                <div>
                  <label
                    htmlFor="interestInput"
                    className="block text-sm font-medium text-[#f6f2e8]"
                  >
                    Interests &amp; Hobbies <span className="text-[#f0cf7b]">*</span>
                  </label>
                  <p className="mt-1 text-xs text-[#b3c7be]">
                    Add hobbies, aesthetics, or favorite pastimes. Press Enter or
                    click a suggestion below.
                  </p>

                  <div className="mt-2.5 flex gap-2">
                    <input
                      id="interestInput"
                      type="text"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={handleInterestKeyDown}
                      placeholder="Type an interest (e.g., Sourdough baking, Jazz)..."
                      className="w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 transition-colors focus:border-[#dab358] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addInterest(interestInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#dab358]/35 bg-[#dab358]/15 px-4 py-3 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add</span>
                    </button>
                  </div>

                  {profile.interests.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <AnimatePresence initial={false}>
                        {profile.interests.map((item) => (
                          <motion.button
                            key={item}
                            layout
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            whileTap={{ scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                            type="button"
                            onClick={() => removeInterest(item)}
                            aria-label={`Remove interest ${item}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dab358]/40 bg-[#dab358]/15 px-3 py-1.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-rose-400/50 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <span>{item}</span>
                            <X className="h-3.5 w-3.5 text-[#f0cf7b]" />
                          </motion.button>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#b3c7be]/75">Suggestions:</span>
                    {INTEREST_SUGGESTIONS.filter(
                      (s) =>
                        !profile.interests.some(
                          (i) => i.toLowerCase() === s.toLowerCase()
                        )
                    )
                      .slice(0, 6)
                      .map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => addInterest(suggestion)}
                          className="rounded-lg border border-white/10 bg-[#04110c]/50 px-2.5 py-1 text-xs text-[#b3c7be] transition-colors hover:border-[#dab358]/40 hover:text-[#f6f2e8] cursor-pointer"
                        >
                          + {suggestion}
                        </button>
                      ))}
                  </div>

                  {errors.interests && (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {errors.interests}
                    </p>
                  )}
                </div>

                {/* Step 1 Footer */}
                <div className="flex items-center justify-end border-t border-[#dab358]/15 pt-6">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    <span>Next: Budget &amp; Vibes</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-7"
              >
                {/* Interactive Budget Slider + Numeric Input */}
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor="budget"
                      className="flex items-center gap-2 text-sm font-medium text-[#f6f2e8]"
                    >
                      <SlidersHorizontal className="h-4 w-4 text-[#f0cf7b]" />
                      <span>
                        Budget &amp; Currency{' '}
                        <span className="text-[#f0cf7b]">*</span>
                      </span>
                    </label>
                    <span className="font-mono-tabular text-sm font-semibold text-[#f0cf7b]">
                      {profile.budget
                        ? `${profile.budget} ${profile.currency}`
                        : `Select budget (${profile.currency})`}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <select
                      aria-label="Currency"
                      value={profile.currency}
                      onChange={(e) => {
                        const nextCode = e.target.value as CurrencyCode;
                        const nextMeta =
                          CURRENCIES.find((c) => c.code === nextCode) ||
                          CURRENCIES[0];
                        updateProfile({
                          currency: nextCode,
                          budget: String(
                            Math.round((nextMeta.min + nextMeta.max) / 6 / nextMeta.step) *
                              nextMeta.step
                          ),
                        });
                      }}
                      className="rounded-xl border border-white/15 bg-[#04110c]/80 px-3 py-3 text-sm text-[#f6f2e8] focus:border-[#dab358] focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="budget"
                      type="number"
                      min={1}
                      value={profile.budget}
                      onChange={(e) => updateProfile({ budget: e.target.value })}
                      placeholder="75"
                      className="font-mono-tabular w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none"
                    />
                  </div>

                  <div className="mt-4">
                    <input
                      type="range"
                      aria-label="Budget slider"
                      min={currencyMeta.min}
                      max={currencyMeta.max}
                      step={currencyMeta.step}
                      value={clampedSliderVal}
                      onChange={(e) => updateProfile({ budget: e.target.value })}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#dab358]"
                    />
                    <div className="font-mono-tabular mt-1.5 flex justify-between text-xs text-[#b3c7be]/75">
                      <span>
                        {currencyMeta.min} {currencyMeta.code}
                      </span>
                      <span>
                        {Math.round((currencyMeta.min + currencyMeta.max) / 2)}{' '}
                        {currencyMeta.code}
                      </span>
                      <span>
                        {currencyMeta.max}+ {currencyMeta.code}
                      </span>
                    </div>
                  </div>
                  {errors.budget && (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {errors.budget}
                    </p>
                  )}
                </div>

                {/* Vibe Spectrum Toggles */}
                <div>
                  <span className="block text-sm font-medium text-[#f6f2e8]">
                    Personality Vibe Toggles{' '}
                    <span className="text-xs font-normal text-[#b3c7be]">
                      (Optional — pick what fits them best)
                    </span>
                  </span>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {VIBE_PAIRS.map((pair) => (
                      <div
                        key={pair.id}
                        className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/12 bg-[#04110c]/55 p-1.5"
                      >
                        {[pair.left, pair.right].map((choice) => {
                          const active = selectedVibes[pair.id] === choice;
                          return (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => handleToggleVibe(pair.id, choice)}
                              className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#dab358] text-[#061812]'
                                  : 'text-[#b3c7be] hover:text-[#f6f2e8]'
                              }`}
                            >
                              {choice}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gift Preferences */}
                <div>
                  <span className="block text-sm font-medium text-[#f6f2e8]">
                    Gift Preferences{' '}
                    <span className="text-xs font-normal text-[#b3c7be]">
                      (Optional — select all that apply)
                    </span>
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {PREFERENCE_OPTIONS.map((pref) => {
                      const selected = profile.giftPreferences.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => togglePreference(pref)}
                          className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            selected
                              ? 'bg-[#dab358] text-[#061812]'
                              : 'border border-white/15 bg-[#04110c]/60 text-[#b3c7be] hover:border-[#dab358]/50 hover:text-[#f6f2e8]'
                          }`}
                        >
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Council Strategy */}
                <div>
                  <span className="block text-sm font-medium text-[#f6f2e8]">
                    Council Strategy{' '}
                    <span className="text-xs font-normal text-[#b3c7be]">
                      (How Santa weighs the debate)
                    </span>
                  </span>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {COUNCIL_MODES.map((mode) => {
                      const active =
                        (profile.councilMode || 'balanced') === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => updateProfile({ councilMode: mode.id })}
                          className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#dab358] bg-[#dab358]/15 text-[#f6f2e8]'
                              : 'border-white/12 bg-[#04110c]/60 text-[#b3c7be] hover:border-[#dab358]/40 hover:text-[#f6f2e8]'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#f0cf7b]">
                            {mode.label}
                          </span>
                          <span className="mt-0.5 text-xs opacity-85">
                            {mode.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personalize This Gift (Optional) */}
                <div className="rounded-xl border border-[#dab358]/25 bg-[#04110c]/55 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="block text-sm font-medium text-[#f6f2e8]">
                        Personalize This Gift{' '}
                        <span className="text-xs font-normal text-[#b3c7be]">
                          (Optional — custom engraving, monogram, or inside joke)
                        </span>
                      </span>
                      <p className="mt-0.5 text-xs text-[#b3c7be]">
                        Ask every elf to bake a one-of-one personal detail right into their pitch.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateProfile({
                          personalization: {
                            enabled: !profile.personalization?.enabled,
                            style: profile.personalization?.style || 'engraved',
                            monogramOrName: profile.personalization?.monogramOrName || '',
                            insideJokeOrMemory: profile.personalization?.insideJokeOrMemory || '',
                          },
                        })
                      }
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        profile.personalization?.enabled
                          ? 'bg-[#dab358] text-[#061812]'
                          : 'border border-[#dab358]/40 bg-[#dab358]/10 text-[#f0cf7b] hover:bg-[#dab358]/20'
                      }`}
                    >
                      {profile.personalization?.enabled
                        ? 'Personalized: On'
                        : '+ Add Personal Touch'}
                    </button>
                  </div>

                  {profile.personalization?.enabled && (
                    <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
                      <div className="flex flex-wrap gap-2">
                        {PERSONALIZATION_STYLES.map((st) => {
                          const active =
                            (profile.personalization?.style || 'engraved') === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() =>
                                updateProfile({
                                  personalization: {
                                    ...profile.personalization,
                                    enabled: true,
                                    style: st.id,
                                  },
                                })
                              }
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border border-[#dab358] bg-[#dab358]/20 text-[#f0cf7b]'
                                  : 'border border-white/12 text-[#b3c7be] hover:border-white/25 hover:text-[#f6f2e8]'
                              }`}
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="monogramOrName"
                            className="block text-xs font-medium text-[#b3c7be]"
                          >
                            Name, Initials, or Date to Feature
                          </label>
                          <input
                            id="monogramOrName"
                            type="text"
                            maxLength={60}
                            value={profile.personalization?.monogramOrName || ''}
                            onChange={(e) =>
                              updateProfile({
                                personalization: {
                                  ...profile.personalization,
                                  enabled: true,
                                  monogramOrName: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. M.K. · Est. 2026"
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#04110c]/85 px-3.5 py-2.5 text-xs text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="insideJokeOrMemory"
                            className="block text-xs font-medium text-[#b3c7be]"
                          >
                            Shared Memory or Inside Joke
                          </label>
                          <input
                            id="insideJokeOrMemory"
                            type="text"
                            maxLength={240}
                            value={profile.personalization?.insideJokeOrMemory || ''}
                            onChange={(e) =>
                              updateProfile({
                                personalization: {
                                  ...profile.personalization,
                                  enabled: true,
                                  insideJokeOrMemory: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. Always stealing extra espresso shots"
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#04110c]/85 px-3.5 py-2.5 text-xs text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional Info */}
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <label
                      htmlFor="additionalInfo"
                      className="block text-sm font-medium text-[#f6f2e8]"
                    >
                      Additional Information{' '}
                      <span className="text-xs font-normal text-[#b3c7be]">
                        (Optional)
                      </span>
                    </label>
                    <span className="font-mono-tabular text-xs text-[#b3c7be]/75">
                      {profile.additionalInfo.length}/1500
                    </span>
                  </div>
                  <textarea
                    id="additionalInfo"
                    rows={3}
                    maxLength={1500}
                    value={profile.additionalInfo}
                    onChange={(e) =>
                      updateProfile({ additionalInfo: e.target.value })
                    }
                    placeholder="What do they already own? Any dislikes, allergies, apartment space limits, or inside jokes?"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-4 py-3 text-sm leading-relaxed text-[#f6f2e8] placeholder-[#b3c7be]/45 transition-colors focus:border-[#dab358] focus:outline-none"
                  />
                </div>

                {/* Step 2 Footer */}
                <div className="flex flex-col justify-between gap-4 border-t border-[#dab358]/15 pt-6 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setFormStep(1)}
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 px-4 py-3 text-xs font-semibold text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer sm:self-center"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Step 1</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#dab358] px-6 py-3.5 text-sm font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#061812] border-t-transparent" />
                        <span>Consulting the Elves...</span>
                      </>
                    ) : (
                      <>
                        <span>Get Three Elf Proposals</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Live Brief Summary Column */}
        <aside className="space-y-6 rounded-2xl p-6 workshop-glass lg:col-span-4">
          <div>
            <p className="text-xs font-medium text-[#f0cf7b]">
              Live Workshop Brief
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
              {profile.recipientName.trim() || 'Unnamed Recipient'}
            </h2>
            <p className="mt-1 text-xs text-[#b3c7be]">
              {[
                profile.recipientAge ? `Age ${profile.recipientAge}` : null,
                profile.relationship || null,
                profile.occasion || null,
              ]
                .filter(Boolean)
                .join(' · ') || 'Fill in the brief to preview'}
            </p>
          </div>

          <dl className="space-y-4 border-t border-white/10 pt-4 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[#b3c7be]">Target Budget</dt>
              <dd className="font-mono-tabular font-semibold text-[#f0cf7b]">
                {profile.budget ? `${profile.budget} ${profile.currency}` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[#b3c7be]">Interests</dt>
              <dd className="mt-1 text-sm text-[#f6f2e8]">
                {profile.interests.length > 0
                  ? profile.interests.join(' · ')
                  : 'No interests added yet'}
              </dd>
            </div>
            {(profile.giftPreferences.length > 0 ||
              Object.values(selectedVibes).length > 0) && (
              <div>
                <dt className="text-[#b3c7be]">Preferences &amp; Vibes</dt>
                <dd className="mt-1 text-sm text-[#f6f2e8]">
                  {Array.from(
                    new Set([
                      ...profile.giftPreferences,
                      ...Object.values(selectedVibes),
                    ])
                  ).join(' · ')}
                </dd>
              </div>
            )}
            {profile.personalization?.enabled && (
              <div>
                <dt className="text-[#b3c7be]">Personalization Touch</dt>
                <dd className="mt-1 text-sm text-[#f0cf7b]">
                  {[
                    PERSONALIZATION_STYLES.find(
                      (s) => s.id === profile.personalization?.style
                    )?.label || 'Engraved Keepsake',
                    profile.personalization.monogramOrName || null,
                    profile.personalization.insideJokeOrMemory || null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </dd>
              </div>
            )}
          </dl>

          <div className="border-t border-white/10 pt-5">
            <p className="text-xs font-medium text-[#b3c7be]">
              Waiting at the Drafting Table
            </p>
            <div className="mt-3 space-y-3">
              {ORDERED_ELVES.map((elf) => (
                <div key={elf.id} className="flex items-center gap-3">
                  <PortraitAvatar
                    src={elf.imagePath}
                    alt={elf.name}
                    fallbackLabel={elf.givenName}
                    className="h-10 w-10 rounded-lg border border-white/10 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#f6f2e8]">
                      {elf.name}
                    </p>
                    <p className="truncate text-xs text-[#b3c7be]">
                      {elf.personality}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
