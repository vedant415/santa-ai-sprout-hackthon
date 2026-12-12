import { useEffect, useState } from 'react';
import { Check, Copy, Edit3, Sparkles } from 'lucide-react';
import type {
  CustomPersonalizationPlan,
  PersonalizationStyle,
  RecipientProfile,
} from '../types/workshop';

interface GiftPersonalizeStudioProps {
  recipient: RecipientProfile;
  selectedGift: string;
  plan: CustomPersonalizationPlan | null;
  isLoading: boolean;
  error: string | null;
  onGenerate: (style: PersonalizationStyle, customFocus: string) => void;
  onUpdatePlan: (updated: CustomPersonalizationPlan) => void;
}

const STYLE_OPTIONS: Array<{
  id: PersonalizationStyle;
  label: string;
  plaqueClass: string;
  titleClass: string;
  subClass: string;
}> = [
  {
    id: 'engraved',
    label: 'Brass Engraving',
    plaqueClass:
      'border-[#dab358]/60 bg-gradient-to-br from-[#2d2410] via-[#1c1609] to-[#0e0b05]',
    titleClass: 'text-[#f3d47d]',
    subClass: 'text-[#d8c18a]',
  },
  {
    id: 'monogrammed',
    label: 'Leather & Foil Monogram',
    plaqueClass:
      'border-amber-700/60 bg-gradient-to-br from-[#2a1710] via-[#1d100b] to-[#120906]',
    titleClass: 'text-[#f0cf7b]',
    subClass: 'text-amber-200/75',
  },
  {
    id: 'custom_print',
    label: 'Archival Custom Label',
    plaqueClass: 'border-[#d6cbb2] bg-[#f7f0df]',
    titleClass: 'text-[#1c1917]',
    subClass: 'text-[#57534e]',
  },
  {
    id: 'memory_edition',
    label: 'Inside-Joke Edition',
    plaqueClass:
      'border-emerald-400/45 bg-gradient-to-br from-[#0e3224] via-[#082017] to-[#04120c]',
    titleClass: 'text-[#f6f2e8]',
    subClass: 'text-emerald-200/80',
  },
];

export function GiftPersonalizeStudio({
  recipient,
  selectedGift,
  plan,
  isLoading,
  error,
  onGenerate,
  onUpdatePlan,
}: GiftPersonalizeStudioProps) {
  const [style, setStyle] = useState<PersonalizationStyle>(
    recipient.personalization?.style || 'engraved'
  );
  const [customFocus, setCustomFocus] = useState(
    [
      recipient.personalization?.monogramOrName,
      recipient.personalization?.insideJokeOrMemory,
    ]
      .filter(Boolean)
      .join(' — ')
  );
  const [isEditingLive, setIsEditingLive] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (recipient.personalization?.style) {
      setStyle(recipient.personalization.style);
    }
  }, [recipient.personalization?.style]);

  const activeStyleMeta =
    STYLE_OPTIONS.find((s) => s.id === style) || STYLE_OPTIONS[0];

  const previewLine =
    plan?.engravingLine ||
    recipient.personalization?.monogramOrName?.trim() ||
    `${recipient.recipientName} · ${recipient.occasion}`;

  const previewSubtitle =
    plan?.tagSubtitle ||
    recipient.personalization?.insideJokeOrMemory?.trim() ||
    `${recipient.interests[0] || 'Custom Edition'} · 2026`;

  const handleCopyInscription = async () => {
    const text = `${previewLine}\n${previewSubtitle}`;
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
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="rounded-2xl p-6 sm:p-7 workshop-glass">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Gift Personalization Studio</span>
          </div>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#f6f2e8]">
            Make &ldquo;{selectedGift}&rdquo; One of One
          </h3>
          <p className="mt-1 text-xs text-[#b3c7be]">
            Design a custom engraving, monogram, or inside-joke edition and preview
            it live on the keepsake tag.
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => onGenerate(style, customFocus)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#dab358] px-4 py-2.5 text-xs font-semibold text-[#061812] transition-all hover:bg-[#f0cf7b] active:scale-[0.98] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer md:self-center"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {isLoading
              ? 'Crafting Custom Idea...'
              : plan
                ? 'Refresh Custom Idea'
                : 'Design Custom Touch'}
          </span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-4 lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-[#b3c7be]">
              1. Pick Customization Style
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStyle(opt.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    style === opt.id
                      ? 'border-[#dab358] bg-[#dab358]/20 text-[#f0cf7b]'
                      : 'border-white/12 text-[#b3c7be] hover:border-white/25 hover:text-[#f6f2e8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-personalize-hint"
              className="block text-xs font-medium text-[#b3c7be]"
            >
              2. Name, Initials, Date, or Inside Joke (Optional)
            </label>
            <input
              id="custom-personalize-hint"
              type="text"
              maxLength={200}
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              placeholder={`e.g. "${recipient.recipientName} · Balcony Brew Club"`}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#04110c]/80 px-3.5 py-2.5 text-xs text-[#f6f2e8] placeholder-[#b3c7be]/45 focus:border-[#dab358] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          {plan && (
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#04110c]/55 p-4 text-xs">
              <p className="font-semibold text-[#f0cf7b]">{plan.styleLabel}</p>
              <p className="leading-relaxed text-[#e6dfd1]">{plan.howToApply}</p>
              <p className="italic leading-relaxed text-[#b3c7be]">
                {plan.keepsakeNote}
              </p>
            </div>
          )}
        </div>

        {/* Live Keepsake Plaque Preview */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div
            className={`relative flex min-h-[168px] flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-inner transition-colors ${activeStyleMeta.plaqueClass}`}
          >
            <p
              className={`text-[10px] font-semibold uppercase tracking-[0.22em] opacity-80 ${activeStyleMeta.subClass}`}
            >
              {activeStyleMeta.label} Preview
            </p>

            {isEditingLive ? (
              <div className="mt-3 w-full max-w-sm space-y-2">
                <input
                  type="text"
                  maxLength={80}
                  value={previewLine}
                  onChange={(e) =>
                    onUpdatePlan({
                      styleLabel: plan?.styleLabel || activeStyleMeta.label,
                      engravingLine: e.target.value,
                      tagSubtitle: previewSubtitle,
                      howToApply:
                        plan?.howToApply ||
                        `Apply this custom ${activeStyleMeta.label.toLowerCase()} directly or on an attached keepsake tag.`,
                      keepsakeNote:
                        plan?.keepsakeNote ||
                        'Customized specifically for this recipient.',
                    })
                  }
                  aria-label="Edit engraving line"
                  className="w-full rounded-lg border border-current/25 bg-black/20 px-3 py-1.5 text-center font-display text-base font-semibold text-inherit focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={previewSubtitle}
                  onChange={(e) =>
                    onUpdatePlan({
                      styleLabel: plan?.styleLabel || activeStyleMeta.label,
                      engravingLine: previewLine,
                      tagSubtitle: e.target.value,
                      howToApply:
                        plan?.howToApply ||
                        `Apply this custom ${activeStyleMeta.label.toLowerCase()} directly or on an attached keepsake tag.`,
                      keepsakeNote:
                        plan?.keepsakeNote ||
                        'Customized specifically for this recipient.',
                    })
                  }
                  aria-label="Edit engraving subtitle"
                  className="w-full rounded-lg border border-current/25 bg-black/20 px-3 py-1 text-center text-xs text-inherit focus:outline-none"
                />
              </div>
            ) : (
              <>
                <p
                  className={`mt-3 font-display text-xl font-semibold tracking-wide sm:text-2xl ${activeStyleMeta.titleClass}`}
                >
                  {previewLine}
                </p>
                <p
                  className={`mt-1.5 text-xs tracking-wider ${activeStyleMeta.subClass}`}
                >
                  {previewSubtitle}
                </p>
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditingLive((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{isEditingLive ? 'Done Editing' : 'Edit Engraving'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyInscription}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dab358]/40 bg-[#dab358]/10 px-3 py-1.5 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/20 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Copied Inscription</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Inscription</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
