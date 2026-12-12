export type ElfId = 'practical' | 'sentimental' | 'chaotic';

export type ScreenId =
  | 'landing'
  | 'form'
  | 'recommendations'
  | 'debate'
  | 'verdict'
  | 'share';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'CAD' | 'AUD' | 'JPY';

export type CouncilMode = 'balanced' | 'budget_first' | 'heartfelt' | 'surprise_me';

export type PersonalizationStyle =
  | 'engraved'
  | 'monogrammed'
  | 'custom_print'
  | 'memory_edition';

export interface GiftPersonalizationBrief {
  enabled: boolean;
  style?: PersonalizationStyle;
  monogramOrName?: string;
  insideJokeOrMemory?: string;
}

export interface RecipientProfile {
  recipientName: string;
  recipientAge: string;
  relationship: string;
  interests: string[];
  budget: string;
  currency: CurrencyCode;
  occasion: string;
  giftPreferences: string[];
  additionalInfo: string;
  councilMode?: CouncilMode;
  personalization?: GiftPersonalizationBrief;
}

export interface ElfRecommendation {
  elfId: ElfId;
  characterName: string;
  personality: string;
  giftRecommendation: string;
  estimatedPrice: string;
  reasoning: string;
  advantages: string[];
  potentialDisadvantages: string[];
  openingPitch: string;
  personalizationIdea?: string;
}

export interface DebateTurn {
  id: string;
  round: number;
  elfId: ElfId;
  characterName: string;
  targetElfId?: ElfId | 'all';
  message: string;
  toneTag: string;
}

export interface AlternativeComparison {
  elfId: ElfId;
  characterName: string;
  giftTitle: string;
  whyWinningGiftBeatsIt: string;
}

export interface VerdictCriterionRow {
  criterion: string;
  practicalRating: string;
  sentimentalRating: string;
  chaoticRating: string;
  leaderElfId: ElfId;
}

export interface SantaVerdict {
  winningElfId: ElfId;
  winningElfName: string;
  selectedGift: string;
  estimatedPrice: string;
  whySantaSelectedIt: string;
  howItMatchesRecipient: string;
  whyItBeatsAlternatives: AlternativeComparison[];
  evaluationMatrix?: VerdictCriterionRow[];
  santaClosingRemark: string;
  giftingTips: string[];
  personalizationTouch?: string;
}

export interface GroundedProductSource {
  title: string;
  url: string;
}

export interface GroundedProductsResult {
  mode?: 'grounded_search' | 'smart_search_guide';
  summary: string;
  sources: GroundedProductSource[];
}

export interface GiftCardNote {
  elfId: ElfId;
  styleLabel: string;
  headline: string;
  body: string;
  signOff: string;
}

export interface WrappingPlan {
  themeTitle: string;
  paperAndColors: string;
  ribbonAndTag: string;
  unboxingSteps: string[];
}

export interface DuoBundlePlan {
  mainGift: string;
  mainEstimatedPrice: string;
  companionGift: string;
  companionEstimatedPrice: string;
  combinedEstimatedPrice: string;
  whyDuoWorks: string;
}

export interface CustomPersonalizationPlan {
  styleLabel: string;
  engravingLine: string;
  tagSubtitle: string;
  howToApply: string;
  keepsakeNote: string;
}

export interface SavedGiftDossier {
  id: string;
  savedAt: string;
  purchased: boolean;
  checklist?: {
    bought: boolean;
    wrapped: boolean;
    cardWritten: boolean;
  };
  recipient: RecipientProfile;
  recommendations: ElfRecommendation[];
  debate: DebateTurn[];
  verdict: SantaVerdict;
  wrappingPlan?: WrappingPlan | null;
  duoBundle?: DuoBundlePlan | null;
  giftNote?: GiftCardNote | null;
  customPersonalization?: CustomPersonalizationPlan | null;
}

export type ElfReaction = 'favorite' | 'up' | 'down';

export type DebateReactionTag = 'Good point' | 'Too pricey' | 'Too risky';

export type GiftCardTheme = 'evergreen' | 'parchment' | 'frost';

export interface PriorityWeights {
  utility: number;
  meaning: number;
  surprise: number;
}

export interface GiftChecklistState {
  bought: boolean;
  wrapped: boolean;
  cardWritten: boolean;
}

export interface GroupVoteSession {
  sessionId: string;
  createdAt: string;
  recipient: RecipientProfile;
  recommendations: ElfRecommendation[];
  votes: Record<ElfId, number>;
  voterCount: number;
}
