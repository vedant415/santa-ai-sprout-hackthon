import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  PenTool,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  CustomPersonalizationPlan,
  DuoBundlePlan,
  ElfId,
  ElfRecommendation,
  GiftCardNote,
  GiftCardTheme,
  GroundedProductsResult,
  PersonalizationStyle,
  RecipientProfile,
  SantaVerdict,
  WrappingPlan,
} from '../../types/workshop';
import { ELF_PROFILES } from '../../data/characters';
import { PortraitAvatar } from '../PortraitAvatar';
import { WorkshopExtrasSection } from '../WorkshopExtrasSection';
import { GiftPersonalizeStudio } from '../GiftPersonalizeStudio';
import { isSafeHttpUrl } from '../../utils/api';

interface GiftChecklistState {
  bought: boolean;
  wrapped: boolean;
  cardWritten: boolean;
}

interface ShareScreenProps {
  recipient: RecipientProfile;
  recommendations: ElfRecommendation[];
  verdict: SantaVerdict;
  groundedProducts: GroundedProductsResult | null;
  isSearchingProducts: boolean;
  productSearchError: string | null;
  giftNote: GiftCardNote | null;
  isNoteLoading: boolean;
  noteError: string | null;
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
  checklist: GiftChecklistState;
  onToggleChecklistItem: (key: keyof GiftChecklistState) => void;
  onTogglePurchased: () => void;
  onSearchProducts: () => void;
  onGenerateNote: (elfId: ElfId) => void;
  onUpdateNote: (updated: GiftCardNote) => void;
  onGenerateWrapping: () => void;
  onGenerateDuo: (splitRatio: number) => void;
  onGeneratePersonalization: (
    style: PersonalizationStyle,
    customFocus: string
  ) => void;
  onUpdatePersonalization: (updated: CustomPersonalizationPlan) => void;
  onStartAnother: () => void;
}

const CARD_THEMES: Array<{
  id: GiftCardTheme;
  label: string;
  containerClass: string;
  titleClass: string;
  bodyClass: string;
  metaClass: string;
}> = [
  {
    id: 'evergreen',
    label: 'Evergreen & Gold',
    containerClass: 'border-[#dab358]/35 bg-[#04110c]/85',
    titleClass: 'text-[#f0cf7b]',
    bodyClass: 'text-[#f6f2e8]',
    metaClass: 'text-[#b3c7be]',
  },
  {
    id: 'parchment',
    label: 'Warm Parchment',
    containerClass: 'border-[#dab358]/50 bg-[#f7f0df]',
    titleClass: 'text-[#7c2d12]',
    bodyClass: 'text-[#1c1917]',
    metaClass: 'text-[#57534e]',
  },
  {
    id: 'frost',
    label: 'Midnight Frost',
    containerClass: 'border-sky-300/35 bg-[#0a1929]',
    titleClass: 'text-sky-200',
    bodyClass: 'text-slate-100',
    metaClass: 'text-slate-300',
  },
];

export function ShareScreen({
  recipient,
  recommendations,
  verdict,
  groundedProducts,
  isSearchingProducts,
  productSearchError,
  giftNote,
  isNoteLoading,
  noteError,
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
  checklist,
  onToggleChecklistItem,
  onTogglePurchased,
  onSearchProducts,
  onGenerateNote,
  onUpdateNote,
  onGenerateWrapping,
  onGenerateDuo,
  onGeneratePersonalization,
  onUpdatePersonalization,
  onStartAnother,
}: ShareScreenProps) {
  const [copied, setCopied] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);
  const [selectedNoteStyle, setSelectedNoteStyle] = useState<ElfId>('sentimental');
  const [cardTheme, setCardTheme] = useState<GiftCardTheme>('evergreen');
  const [isEditingNote, setIsEditingNote] = useState(false);

  const activeTheme =
    CARD_THEMES.find((t) => t.id === cardTheme) || CARD_THEMES[0];

  const buildShareText = (): string => {
    const lines = [
      `SANTA'S WORKSHOP AI — GIFT DOSSIER`,
      `Recipient: ${recipient.recipientName} (Age ${recipient.recipientAge}, ${recipient.relationship})`,
      `Occasion: ${recipient.occasion} | Target Budget: ${recipient.budget} ${recipient.currency}`,
      `Interests: ${recipient.interests.join(', ')}`,
      ``,
      `SANTA'S FINAL VERDICT: ${verdict.selectedGift}`,
      `Winning Elf: ${verdict.winningElfName}`,
      `Estimated Price Range: ${verdict.estimatedPrice} (AI estimate, not a live verified price)`,
      `Why Selected: ${verdict.whySantaSelectedIt}`,
      `Recipient Fit: ${verdict.howItMatchesRecipient}`,
      ``,
      `ALL THREE ELF SUGGESTIONS:`,
      ...recommendations.map(
        (rec) =>
          `- ${rec.characterName}: ${rec.giftRecommendation} (Est. ${rec.estimatedPrice})\n  Reasoning: ${rec.reasoning}`
      ),
      ``,
      `Santa's Note: "${verdict.santaClosingRemark}"`,
      ...(customPersonalization
        ? [
            ``,
            `PERSONALIZATION PLAN (${customPersonalization.styleLabel}): "${customPersonalization.engravingLine}" (${customPersonalization.tagSubtitle})`,
          ]
        : verdict.personalizationTouch
          ? [``, `PERSONALIZATION TOUCH: ${verdict.personalizationTouch}`]
          : []),
    ];
    return lines.join('\n');
  };

  const handleCopyResult = async () => {
    const text = buildShareText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback for restricted clipboard permissions
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const handleDownloadSummary = () => {
    const blob = new Blob([buildShareText()], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = recipient.recipientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.href = url;
    a.download = `santas-workshop-${safeName || 'gift'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyNote = async () => {
    if (!giftNote) return;
    const text = `${giftNote.headline}\n\n${giftNote.body}\n\n${giftNote.signOff}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedNote(true);
    window.setTimeout(() => setCopiedNote(false), 2400);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#dab358]/15 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#f0cf7b]">
            Step 05 · Gift Summary &amp; Sharing
          </p>
          <h1
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#f6f2e8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Your Gift Dossier for {recipient.recipientName}
          </h1>
          <p className="mt-2 text-sm text-[#b3c7be]">
            Copy your full result, save a copy, review all three elf ideas, or
            shop for someone else.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyResult}
            className="inline-flex items-center gap-2 rounded-xl bg-[#dab358] px-5 py-2.5 text-xs font-semibold text-[#061812] transition-all duration-150 hover:bg-[#f0cf7b] active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied Result</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Result</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .txt</span>
          </button>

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
            <span>{isPurchased ? 'Purchased' : 'Mark Purchased'}</span>
          </button>

          <button
            type="button"
            onClick={onStartAnother}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/35 bg-[#dab358]/10 px-4 py-2.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Start Another Recommendation</span>
          </button>
        </div>
      </div>

      {/* Santa's Winning Card Summary */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 rounded-2xl p-6 sm:p-8 workshop-glass-elevated"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
              <Award className="h-4 w-4" />
              <span>Santa&apos;s Chosen Winner · Endorsed by {verdict.winningElfName}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#f6f2e8] sm:text-3xl">
              {verdict.selectedGift}
            </h2>
          </div>
          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-[#b3c7be]">Estimated Price Range</p>
            <p className="font-mono-tabular mt-0.5 text-lg font-semibold text-[#f0cf7b]">
              {verdict.estimatedPrice}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <p className="text-sm leading-relaxed text-[#e6dfd1]">
            {verdict.whySantaSelectedIt}
          </p>
          <p className="text-sm leading-relaxed text-[#b3c7be]">
            {verdict.howItMatchesRecipient}
          </p>
        </div>

        {/* Gift-Ready Progress Checklist */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <span className="text-xs font-semibold text-[#f0cf7b]">
            Gift-Ready Checklist
          </span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'bought', label: 'Gift Bought' },
                { key: 'wrapped', label: 'Wrapped & Tagged' },
                { key: 'cardWritten', label: 'Card Written' },
              ] as Array<{ key: keyof GiftChecklistState; label: string }>
            ).map((step) => {
              const done = checklist[step.key];
              return (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => onToggleChecklistItem(step.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    done
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/15 text-[#b3c7be] hover:border-[#dab358]/50 hover:text-[#f6f2e8]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Custom Gift Card Note Studio + Live Product Finder */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Gift Card Note Studio */}
        <div className="rounded-2xl p-6 sm:p-7 workshop-glass lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
                <PenTool className="h-3.5 w-3.5" />
                <span>Custom Gift Note Studio</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
                Write the Card for {recipient.recipientName}
              </h2>
            </div>

            <button
              type="button"
              disabled={isNoteLoading}
              onClick={() => onGenerateNote(selectedNoteStyle)}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#dab358] px-4 py-2 text-xs font-semibold text-[#061812] transition-colors hover:bg-[#f0cf7b] disabled:opacity-50 whitespace-nowrap cursor-pointer sm:self-center"
            >
              <span>
                {isNoteLoading
                  ? 'Composing Note...'
                  : giftNote
                    ? 'Rewrite Note'
                    : 'Generate Card Note'}
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'sentimental', label: 'Heartfelt · Clara' },
                  { id: 'chaotic', label: 'Witty & Fun · Pippin' },
                  { id: 'practical', label: 'Crisp & Classic · Alden' },
                ] as Array<{ id: ElfId; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedNoteStyle(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    selectedNoteStyle === opt.id
                      ? 'bg-[#dab358]/20 text-[#f0cf7b] border border-[#dab358]/50'
                      : 'border border-white/12 text-[#b3c7be] hover:text-[#f6f2e8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CARD_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCardTheme(theme.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    cardTheme === theme.id
                      ? 'border-[#dab358] bg-[#dab358]/15 text-[#f0cf7b]'
                      : 'border-white/10 text-[#b3c7be]/80 hover:text-[#f6f2e8]'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          {noteError && (
            <p className="mt-3 text-xs text-rose-300">{noteError}</p>
          )}

          {giftNote ? (
            <div
              className={`mt-5 rounded-xl border p-5 transition-colors ${activeTheme.containerClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`text-xs ${activeTheme.metaClass}`}>
                  {giftNote.styleLabel}
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditingNote((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-md border border-current/25 px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer ${activeTheme.titleClass}`}
                >
                  <Edit3 className="h-3 w-3" />
                  <span>{isEditingNote ? 'Preview Card' : 'Edit Text'}</span>
                </button>
              </div>

              {isEditingNote ? (
                <div className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={giftNote.headline}
                    onChange={(e) =>
                      onUpdateNote({ ...giftNote, headline: e.target.value })
                    }
                    className="w-full rounded-lg border border-black/15 bg-black/15 px-3 py-2 text-sm font-semibold text-inherit focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={giftNote.body}
                    onChange={(e) =>
                      onUpdateNote({ ...giftNote, body: e.target.value })
                    }
                    className="w-full rounded-lg border border-black/15 bg-black/15 px-3 py-2 text-sm leading-relaxed text-inherit focus:outline-none"
                  />
                  <input
                    type="text"
                    value={giftNote.signOff}
                    onChange={(e) =>
                      onUpdateNote({ ...giftNote, signOff: e.target.value })
                    }
                    className="w-full rounded-lg border border-black/15 bg-black/15 px-3 py-2 text-sm italic text-inherit focus:outline-none"
                  />
                </div>
              ) : (
                <>
                  <h3
                    className={`mt-2 font-display text-lg font-semibold ${activeTheme.titleClass}`}
                  >
                    {giftNote.headline}
                  </h3>
                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${activeTheme.bodyClass}`}
                  >
                    {giftNote.body}
                  </p>
                  <p
                    className={`mt-3 font-display text-sm italic ${activeTheme.metaClass}`}
                  >
                    {giftNote.signOff}
                  </p>
                </>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5 border-t border-current/15 pt-4">
                <button
                  type="button"
                  onClick={handleCopyNote}
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-current/25 px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer ${activeTheme.bodyClass}`}
                >
                  {copiedNote ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied Note</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Card Note</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-current/25 px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer ${activeTheme.bodyClass}`}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Dossier</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <p className="text-xs leading-relaxed text-[#b3c7be]">
                Pick an elf&apos;s writing style above and click{' '}
                <span className="text-[#f6f2e8]">Generate Card Note</span>, or
                write your own message.
              </p>
              <button
                type="button"
                onClick={() => {
                  onUpdateNote({
                    elfId: selectedNoteStyle,
                    styleLabel: 'Custom Handwritten Note',
                    headline: `For ${recipient.recipientName},`,
                    body: `Wishing you a wonderful ${recipient.occasion}! I picked this out knowing how much you love ${recipient.interests[0] || 'thoughtful moments'}.`,
                    signOff: 'With warm wishes,',
                  });
                  setIsEditingNote(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Write My Own</span>
              </button>
            </div>
          )}
        </div>

        {/* Grounded Real Product Links */}
        <div className="flex flex-col justify-between rounded-2xl p-6 sm:p-7 workshop-glass lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#f6f2e8]">
                Real Shopping Links
              </h2>
              <button
                type="button"
                disabled={isSearchingProducts}
                onClick={onSearchProducts}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dab358]/40 bg-[#dab358]/10 px-3 py-1.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                <span>
                  {isSearchingProducts
                    ? 'Searching...'
                    : groundedProducts
                      ? 'Refresh'
                      : 'Find Links'}
                </span>
              </button>
            </div>

            {productSearchError && (
              <p className="mt-3 text-xs text-rose-300">{productSearchError}</p>
            )}

            {groundedProducts ? (
              <div className="mt-4 space-y-3">
                {groundedProducts.summary && (
                  <p className="text-xs leading-relaxed text-[#b3c7be]">
                    {groundedProducts.summary}
                  </p>
                )}
                <div className="space-y-2">
                  {groundedProducts.sources
                    .filter((src) => isSafeHttpUrl(src.url))
                    .map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/12 bg-[#04110c]/70 px-3 py-2 text-xs text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 hover:text-[#f0cf7b]"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#f0cf7b]" />
                      </a>
                    ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-[#b3c7be]">
                Click <span className="text-[#f6f2e8]">Find Links</span> to get a
                tailored buying guide and live storefront search links matching{' '}
                <span className="text-[#f0cf7b]">{verdict.selectedGift}</span>.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-8">
        <GiftPersonalizeStudio
          recipient={recipient}
          selectedGift={verdict.selectedGift}
          plan={customPersonalization}
          isLoading={isPersonalizing}
          error={personalizeError}
          onGenerate={onGeneratePersonalization}
          onUpdatePlan={onUpdatePersonalization}
        />
      </div>

      <div className="mt-8">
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
      </div>

      {/* All Three Elf Suggestions Side by Side */}
      <section className="mt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-display text-2xl font-semibold text-[#f6f2e8]">
            All Three Elf Suggestions
          </h2>
          <p className="text-xs text-[#b3c7be]">
            Estimated prices are AI ranges, not verified live retail prices.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {recommendations.map((rec) => {
            const char = ELF_PROFILES[rec.elfId];
            const isWinner = rec.elfId === verdict.winningElfId;
            return (
              <article
                key={rec.elfId}
                className={`flex flex-col justify-between rounded-2xl p-6 workshop-glass ${
                  isWinner
                    ? 'border-[#dab358]/60 bg-[#103326]/80'
                    : char.subtleBorderClass
                }`}
              >
                <div>
                  <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
                    <PortraitAvatar
                      src={char.imagePath}
                      alt={rec.characterName}
                      fallbackLabel={char.givenName}
                      className="h-12 w-12 rounded-xl border border-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className={`text-xs font-medium ${char.textAccentClass}`}>
                        {rec.characterName}
                        {isWinner ? ' · Selected by Santa' : ''}
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-semibold text-[#f6f2e8]">
                        {rec.giftRecommendation}
                      </h3>
                    </div>
                  </div>

                  <p className="font-mono-tabular mt-3 text-xs font-semibold text-[#f0cf7b]">
                    Estimated: {rec.estimatedPrice}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#b3c7be]">
                    {rec.reasoning}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#e6dfd1]">
                  <p className="font-semibold text-emerald-300">Key Strengths</p>
                  <p className="mt-1 leading-relaxed text-[#b3c7be]">
                    {rec.advantages.join(' · ')}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
