import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type {
  CustomPersonalizationPlan,
  DebateTurn,
  DuoBundlePlan,
  ElfId,
  ElfReaction,
  ElfRecommendation,
  GiftCardNote,
  GiftChecklistState,
  GroundedProductsResult,
  GroupVoteSession,
  PersonalizationStyle,
  PriorityWeights,
  RecipientProfile,
  SantaVerdict,
  SavedGiftDossier,
  ScreenId,
  WrappingPlan,
} from './types/workshop';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { WorkshopHeader } from './components/WorkshopHeader';
import { SavedHistoryDrawer } from './components/SavedHistoryDrawer';
import { LandingScreen } from './components/screens/LandingScreen';
import { GiftFormScreen } from './components/screens/GiftFormScreen';
import { RecommendationsScreen } from './components/screens/RecommendationsScreen';
import { DebateScreen } from './components/screens/DebateScreen';
import { VerdictScreen } from './components/screens/VerdictScreen';
import { ShareScreen } from './components/screens/ShareScreen';
import { getJson, postJson } from './utils/api';
import {
  getOrCreateVoterId,
  getVotedSessions,
  loadSavedDossiers,
  loadSeasonalBudget,
  markSessionVoted,
  persistSavedDossiers,
  persistSeasonalBudget,
} from './utils/storage';

const EMPTY_PROFILE: RecipientProfile = {
  recipientName: '',
  recipientAge: '',
  relationship: '',
  interests: [],
  budget: '',
  currency: 'USD',
  occasion: 'Christmas',
  giftPreferences: [],
  additionalInfo: '',
  councilMode: 'balanced',
};

const DEMO_QUICK_PROFILE: RecipientProfile = {
  recipientName: 'Maya',
  recipientAge: '29',
  relationship: 'Close Friend',
  interests: ['Specialty Coffee', 'Ceramic Pottery', 'Balcony Plants'],
  budget: '85',
  currency: 'USD',
  occasion: 'Christmas',
  giftPreferences: ['Thoughtful & Personal', 'Practical'],
  additionalInfo:
    'Loves slow weekend pour-over mornings and lives in a sunlit small apartment.',
  councilMode: 'balanced',
  personalization: {
    enabled: true,
    style: 'engraved',
    monogramOrName: 'Maya · Est. 2026',
    insideJokeOrMemory: 'Sunday balcony pour-over ritual',
  },
};

const DEFAULT_WEIGHTS: PriorityWeights = {
  utility: 50,
  meaning: 50,
  surprise: 50,
};

function createShuffledOrder(): ElfId[] {
  const arr: ElfId[] = ['practical', 'sentimental', 'chaotic'];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('landing');
  const [recipient, setRecipient] = useState<RecipientProfile>(EMPTY_PROFILE);
  const [recommendations, setRecommendations] = useState<ElfRecommendation[]>([]);
  const [debate, setDebate] = useState<DebateTurn[]>([]);
  const [verdict, setVerdict] = useState<SantaVerdict | null>(null);

  const [isRecLoading, setIsRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  const [isDebateStreaming, setIsDebateStreaming] = useState(false);
  const [activeSpeakerId, setActiveSpeakerId] = useState<ElfId | null>(null);
  const [debateError, setDebateError] = useState<string | null>(null);
  const [elfReactions, setElfReactions] = useState<
    Partial<Record<ElfId, ElfReaction>>
  >({});

  const [isBlindMode, setIsBlindMode] = useState(false);
  const [blindOrder, setBlindOrder] = useState<ElfId[]>(() => createShuffledOrder());
  const [priorityWeights, setPriorityWeights] =
    useState<PriorityWeights>(DEFAULT_WEIGHTS);
  const [lastVerdictWeightsKey, setLastVerdictWeightsKey] = useState('');

  const [isVerdictLoading, setIsVerdictLoading] = useState(false);
  const [verdictError, setVerdictError] = useState<string | null>(null);
  const [isVerdictUnwrapped, setIsVerdictUnwrapped] = useState(false);

  const [rerollingElfId, setRerollingElfId] = useState<ElfId | null>(null);
  const [rerollError, setRerollError] = useState<string | null>(null);

  const [groundedProducts, setGroundedProducts] =
    useState<GroundedProductsResult | null>(null);
  const [isSearchingProducts, setIsSearchingProducts] = useState(false);
  const [productSearchError, setProductSearchError] = useState<string | null>(null);

  const [giftNote, setGiftNote] = useState<GiftCardNote | null>(null);
  const [isNoteLoading, setIsNoteLoading] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const [wrappingPlan, setWrappingPlan] = useState<WrappingPlan | null>(null);
  const [isWrappingLoading, setIsWrappingLoading] = useState(false);
  const [wrappingError, setWrappingError] = useState<string | null>(null);

  const [duoBundle, setDuoBundle] = useState<DuoBundlePlan | null>(null);
  const [isDuoLoading, setIsDuoLoading] = useState(false);
  const [duoError, setDuoError] = useState<string | null>(null);

  const [customPersonalization, setCustomPersonalization] =
    useState<CustomPersonalizationPlan | null>(null);
  const [isPersonalizing, setIsPersonalizing] = useState(false);
  const [personalizeError, setPersonalizeError] = useState<string | null>(null);

  const [savedDossiers, setSavedDossiers] = useState<SavedGiftDossier[]>(() =>
    loadSavedDossiers()
  );
  const [seasonalBudget, setSeasonalBudget] = useState<number>(() =>
    loadSeasonalBudget()
  );
  const [activeDossierId, setActiveDossierId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [groupSession, setGroupSession] = useState<GroupVoteSession | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [userVotedElfId, setUserVotedElfId] = useState<ElfId | null>(null);

  const debateAbortRef = useRef<AbortController | null>(null);

  // Persist Saved Workshop History & Seasonal Budget changes to localStorage
  useEffect(() => {
    persistSavedDossiers(savedDossiers);
  }, [savedDossiers]);

  useEffect(() => {
    persistSeasonalBudget(seasonalBudget);
  }, [seasonalBudget]);

  // Keep active saved dossier updated with newly generated giftNote, wrappingPlan, duoBundle, or customPersonalization
  useEffect(() => {
    if (!activeDossierId) return;
    setSavedDossiers((prev) =>
      prev.map((item) =>
        item.id === activeDossierId
          ? {
              ...item,
              giftNote,
              wrappingPlan,
              duoBundle,
              customPersonalization,
            }
          : item
      )
    );
  }, [activeDossierId, customPersonalization, duoBundle, giftNote, wrappingPlan]);

  // Load shared Group Gift Vote session if ?session= is in the URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session')?.trim();
    if (!sessionId || !/^[a-z0-9-]{4,40}$/.test(sessionId)) return;

    let cancelled = false;
    setIsRecLoading(true);
    setScreen('recommendations');

    getJson<{ session: GroupVoteSession }>(`/api/sessions/${encodeURIComponent(sessionId)}`)
      .then((data) => {
        if (cancelled) return;
        const sess = data.session;
        setRecipient(sess.recipient);
        setRecommendations(sess.recommendations);
        setGroupSession(sess);
        const votedMap = getVotedSessions();
        const prevVote = votedMap[sess.sessionId];
        if (
          prevVote === 'practical' ||
          prevVote === 'sentimental' ||
          prevVote === 'chaotic'
        ) {
          setUserVotedElfId(prevVote);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setRecError(
          err instanceof Error
            ? err.message
            : 'Could not load shared Group Gift voting session.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsRecLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Poll live votes every 4 seconds when a Group Vote session is open on Recommendations
  useEffect(() => {
    if (!groupSession || screen !== 'recommendations') return;
    const interval = window.setInterval(async () => {
      try {
        const data = await getJson<{ session: GroupVoteSession }>(
          `/api/sessions/${encodeURIComponent(groupSession.sessionId)}`
        );
        setGroupSession(data.session);
      } catch {
        // silent background refresh
      }
    }, 4000);
    return () => window.clearInterval(interval);
  }, [groupSession?.sessionId, screen]);

  const unlockedScreens = useMemo(() => {
    const unlocked = new Set<ScreenId>(['landing', 'form']);
    if (recommendations.length === 3 || isRecLoading || recError) {
      unlocked.add('recommendations');
    }
    if (debate.length > 0 || isDebateStreaming || debateError) {
      unlocked.add('debate');
    }
    if (verdict || isVerdictLoading || verdictError) {
      unlocked.add('verdict');
    }
    if (verdict) {
      unlocked.add('share');
    }
    return unlocked;
  }, [
    recommendations.length,
    isRecLoading,
    recError,
    debate.length,
    isDebateStreaming,
    debateError,
    verdict,
    isVerdictLoading,
    verdictError,
  ]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (target: ScreenId) => {
    setScreen(target);
    scrollToTop();
  };

  const fetchRecommendations = useCallback(
    async (
      profile: RecipientProfile,
      options?: { forceRefresh?: boolean; excludeGifts?: string[] }
    ) => {
      debateAbortRef.current?.abort();
      setRecipient(profile);
      setRecommendations([]);
      setDebate([]);
      setVerdict(null);
      setIsVerdictUnwrapped(false);
      setElfReactions({});
      setPriorityWeights(DEFAULT_WEIGHTS);
      setLastVerdictWeightsKey('');
      setBlindOrder(createShuffledOrder());
      setGroundedProducts(null);
      setGiftNote(null);
      setWrappingPlan(null);
      setDuoBundle(null);
      setCustomPersonalization(null);
      setActiveDossierId(null);
      setGroupSession(null);
      setUserVotedElfId(null);
      setRecError(null);
      setRerollError(null);
      setDebateError(null);
      setVerdictError(null);
      setProductSearchError(null);
      setNoteError(null);
      setWrappingError(null);
      setDuoError(null);
      setPersonalizeError(null);
      setSessionError(null);
      setIsRecLoading(true);
      setScreen('recommendations');
      scrollToTop();

      try {
        const data = await postJson<{ recommendations?: ElfRecommendation[] }>(
          '/api/recommend',
          {
            ...profile,
            forceRefresh: options?.forceRefresh === true,
            excludeGifts: options?.excludeGifts ?? [],
          }
        );
        setRecommendations(data.recommendations || []);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach the workshop elves.';
        setRecError(message);
      } finally {
        setIsRecLoading(false);
      }
    },
    []
  );

  const streamDebate = useCallback(
    async (
      profile: RecipientProfile,
      recs: ElfRecommendation[],
      options?: {
        userChallenge?: string;
        targetElfId?: ElfId | 'all';
        existingTranscript?: DebateTurn[];
        reactionsOverride?: Partial<Record<ElfId, ElfReaction>>;
      }
    ) => {
      debateAbortRef.current?.abort();
      const controller = new AbortController();
      debateAbortRef.current = controller;

      const isFollowUp = Boolean(options?.userChallenge);
      if (!isFollowUp) {
        setDebate([]);
      }
      setDebateError(null);
      setIsDebateStreaming(true);
      setActiveSpeakerId(null);
      setScreen('debate');
      if (!isFollowUp) {
        scrollToTop();
      }

      try {
        const response = await fetch('/api/debate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            recipient: profile,
            recommendations: recs,
            userChallenge: options?.userChallenge,
            targetElfId: options?.targetElfId,
            elfReactions: options?.reactionsOverride ?? elfReactions,
            existingTranscript: options?.existingTranscript ?? [],
          }),
        });

        if (!response.ok || !response.body) {
          let errMsg = 'Failed to start the elf debate.';
          try {
            const rawErr = (await response.text()).trim();
            if (rawErr.startsWith('<')) {
              errMsg =
                'The workshop server is momentarily unavailable. Please wait a second and click Retry Debate.';
            } else if (rawErr) {
              const json = JSON.parse(rawErr) as { error?: string };
              if (json.error) errMsg = json.error;
            }
          } catch {
            // ignore JSON parse failure on non-JSON error
          }
          throw new Error(errMsg);
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('text/html')) {
          throw new Error(
            'The workshop server is momentarily restarting. Please wait a second and click Retry Debate.'
          );
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let turnsReceived = 0;

        const processBlock = (block: string) => {
          const lines = block.split('\n');
          let eventName = 'message';
          let dataLine = '';

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLine += line.slice(5).trim();
            }
          }

          if (!dataLine) return;
          const payload = JSON.parse(dataLine);

          if (eventName === 'typing') {
            setActiveSpeakerId(payload.elfId as ElfId);
          } else if (eventName === 'turn') {
            turnsReceived += 1;
            setDebate((prev) => [...prev, payload as DebateTurn]);
          } else if (eventName === 'error') {
            throw new Error(payload.error || 'Debate stream error.');
          } else if (eventName === 'done') {
            setActiveSpeakerId(null);
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            if (block.trim()) processBlock(block);
          }
        }

        if (buffer.trim()) {
          processBlock(buffer);
        }

        if (turnsReceived === 0) {
          throw new Error('The elves did not send any debate responses. Please click Retry Debate.');
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const message =
          err instanceof Error
            ? err.message
            : 'The elf debate encountered an error.';
        setDebateError(message);
      } finally {
        setActiveSpeakerId(null);
        setIsDebateStreaming(false);
      }
    },
    [elfReactions]
  );

  const fetchVerdict = useCallback(
    async (
      profile: RecipientProfile,
      recs: ElfRecommendation[],
      transcript: DebateTurn[],
      weightsOverride?: PriorityWeights
    ) => {
      const activeWeights = weightsOverride ?? priorityWeights;
      const weightsKey = JSON.stringify(activeWeights);
      setVerdict(null);
      setIsVerdictUnwrapped(false);
      setVerdictError(null);
      setIsVerdictLoading(true);
      setScreen('verdict');
      scrollToTop();

      try {
        const data = await postJson<{ verdict: SantaVerdict }>('/api/verdict', {
          recipient: profile,
          recommendations: recs,
          debate: transcript,
          priorityWeights: activeWeights,
        });
        setVerdict(data.verdict);
        setLastVerdictWeightsKey(weightsKey);
        const newId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const entry: SavedGiftDossier = {
          id: newId,
          savedAt: new Date().toISOString(),
          purchased: false,
          checklist: {
            bought: false,
            wrapped: false,
            cardWritten: false,
          },
          recipient: profile,
          recommendations: recs,
          debate: transcript,
          verdict: data.verdict,
          wrappingPlan: null,
          duoBundle: null,
          giftNote: null,
        };
        setActiveDossierId(newId);
        setSavedDossiers((prev) => [entry, ...prev].slice(0, 24));
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Santa Claus right now.';
        setVerdictError(message);
      } finally {
        setIsVerdictLoading(false);
      }
    },
    [priorityWeights]
  );

  const handleRerollElf = useCallback(
    async (elfId: ElfId) => {
      setRerollingElfId(elfId);
      setRerollError(null);
      try {
        const excludedGifts = recommendations.map((r) => r.giftRecommendation);
        const data = await postJson<{ recommendation: ElfRecommendation }>(
          '/api/reroll',
          { recipient, elfId, excludedGifts }
        );
        const updated = data.recommendation;
        setRecommendations((prev) =>
          prev.map((item) => (item.elfId === elfId ? updated : item))
        );
        setElfReactions((prev) => {
          if (!prev[elfId]) return prev;
          const next = { ...prev };
          delete next[elfId];
          return next;
        });
        // Reset downstream debate/verdict/session since recommendations changed
        setDebate([]);
        setVerdict(null);
        setIsVerdictUnwrapped(false);
        setGroundedProducts(null);
        setGiftNote(null);
        setWrappingPlan(null);
        setDuoBundle(null);
        setCustomPersonalization(null);
        setActiveDossierId(null);
        setGroupSession(null);
        setUserVotedElfId(null);
      } catch (err) {
        setRerollError(
          err instanceof Error ? err.message : 'Unable to rethink that gift idea.'
        );
      } finally {
        setRerollingElfId(null);
      }
    },
    [recipient, recommendations]
  );

  const handleReactElf = useCallback((elfId: ElfId, reaction: ElfReaction) => {
    setElfReactions((prev) => {
      if (prev[elfId] === reaction) {
        const next = { ...prev };
        delete next[elfId];
        return next;
      }
      return { ...prev, [elfId]: reaction };
    });
  }, []);

  const handleSearchProducts = useCallback(async () => {
    if (!verdict) return;
    setIsSearchingProducts(true);
    setProductSearchError(null);
    try {
      const data = await postJson<{ result: GroundedProductsResult }>(
        '/api/find-products',
        {
          giftTitle: verdict.selectedGift,
          budget: recipient.budget,
          currency: recipient.currency,
          recipientAge: recipient.recipientAge,
        }
      );
      setGroundedProducts(data.result);
    } catch (err) {
      setProductSearchError(
        err instanceof Error ? err.message : 'Live product search failed.'
      );
    } finally {
      setIsSearchingProducts(false);
    }
  }, [recipient.budget, recipient.currency, recipient.recipientAge, verdict]);

  const handleGenerateNote = useCallback(
    async (elfId: ElfId) => {
      if (!verdict) return;
      setIsNoteLoading(true);
      setNoteError(null);
      try {
        const data = await postJson<{ note: GiftCardNote }>('/api/gift-note', {
          recipient,
          selectedGift: verdict.selectedGift,
          elfId,
        });
        setGiftNote(data.note);
        if (activeDossierId) {
          setSavedDossiers((prev) =>
            prev.map((item) =>
              item.id === activeDossierId
                ? {
                    ...item,
                    checklist: {
                      bought: item.checklist?.bought ?? item.purchased,
                      wrapped: item.checklist?.wrapped ?? false,
                      cardWritten: true,
                    },
                  }
                : item
            )
          );
        }
      } catch (err) {
        setNoteError(
          err instanceof Error ? err.message : 'Could not compose gift note.'
        );
      } finally {
        setIsNoteLoading(false);
      }
    },
    [activeDossierId, recipient, verdict]
  );

  const handleUpdateNote = useCallback(
    (updated: GiftCardNote) => {
      setGiftNote(updated);
      if (activeDossierId) {
        setSavedDossiers((prev) =>
          prev.map((item) =>
            item.id === activeDossierId
              ? {
                  ...item,
                  checklist: {
                    bought: item.checklist?.bought ?? item.purchased,
                    wrapped: item.checklist?.wrapped ?? false,
                    cardWritten: true,
                  },
                }
              : item
          )
        );
      }
    },
    [activeDossierId]
  );

  const handleGenerateWrapping = useCallback(async () => {
    if (!verdict) return;
    setIsWrappingLoading(true);
    setWrappingError(null);
    try {
      const data = await postJson<{ wrappingPlan: WrappingPlan }>(
        '/api/wrapping-plan',
        { recipient, selectedGift: verdict.selectedGift }
      );
      setWrappingPlan(data.wrappingPlan);
    } catch (err) {
      setWrappingError(
        err instanceof Error ? err.message : 'Could not build wrapping plan.'
      );
    } finally {
      setIsWrappingLoading(false);
    }
  }, [recipient, verdict]);

  const handleGenerateDuo = useCallback(
    async (splitRatio: number = 75) => {
      if (!verdict) return;
      setIsDuoLoading(true);
      setDuoError(null);
      try {
        const data = await postJson<{ duoBundle: DuoBundlePlan }>(
          '/api/duo-bundle',
          {
            recipient,
            selectedGift: verdict.selectedGift,
            winningElfId: verdict.winningElfId,
            splitRatio,
          }
        );
        setDuoBundle(data.duoBundle);
      } catch (err) {
        setDuoError(
          err instanceof Error ? err.message : 'Could not split into a gift duo.'
        );
      } finally {
        setIsDuoLoading(false);
      }
    },
    [recipient, verdict]
  );

  const handleGeneratePersonalization = useCallback(
    async (style: PersonalizationStyle, customFocus: string) => {
      if (!verdict) return;
      setIsPersonalizing(true);
      setPersonalizeError(null);
      try {
        const data = await postJson<{ plan: CustomPersonalizationPlan }>(
          '/api/personalize-gift',
          {
            recipient,
            selectedGift: verdict.selectedGift,
            style,
            customFocus,
          }
        );
        setCustomPersonalization(data.plan);
      } catch (err) {
        setPersonalizeError(
          err instanceof Error
            ? err.message
            : 'Could not design personalization touch.'
        );
      } finally {
        setIsPersonalizing(false);
      }
    },
    [recipient, verdict]
  );

  const handleCreateGroupVote = useCallback(async () => {
    if (recommendations.length !== 3) return;
    setIsCreatingSession(true);
    setSessionError(null);
    try {
      const data = await postJson<{ session: GroupVoteSession }>('/api/sessions', {
        recipient,
        recommendations,
      });
      setGroupSession(data.session);
      setUserVotedElfId(null);
      const nextUrl = `${window.location.pathname}?session=${encodeURIComponent(
        data.session.sessionId
      )}`;
      window.history.replaceState(null, '', nextUrl);
    } catch (err) {
      setSessionError(
        err instanceof Error ? err.message : 'Could not open Group Gift vote.'
      );
    } finally {
      setIsCreatingSession(false);
    }
  }, [recipient, recommendations]);

  const handleRefreshGroupVote = useCallback(async () => {
    if (!groupSession) return;
    try {
      const data = await getJson<{ session: GroupVoteSession }>(
        `/api/sessions/${encodeURIComponent(groupSession.sessionId)}`
      );
      setGroupSession(data.session);
    } catch (err) {
      setSessionError(
        err instanceof Error ? err.message : 'Could not refresh vote tally.'
      );
    }
  }, [groupSession]);

  const handleCastGroupVote = useCallback(
    async (elfId: ElfId) => {
      if (!groupSession) return;
      setIsVoting(true);
      setSessionError(null);
      try {
        const data = await postJson<{ session: GroupVoteSession }>(
          `/api/sessions/${encodeURIComponent(groupSession.sessionId)}/vote`,
          { elfId, voterId: getOrCreateVoterId() }
        );
        setGroupSession(data.session);
        setUserVotedElfId(elfId);
        markSessionVoted(groupSession.sessionId, elfId);
      } catch (err) {
        setSessionError(
          err instanceof Error ? err.message : 'Could not record vote.'
        );
      } finally {
        setIsVoting(false);
      }
    },
    [groupSession]
  );

  const handleSantaBreakTie = useCallback(() => {
    if (!groupSession) {
      fetchVerdict(recipient, recommendations, debate);
      return;
    }
    const voteLine: DebateTurn = {
      id: `group-vote-${Date.now()}`,
      round: 99,
      elfId: 'sentimental',
      characterName: 'Workshop Group Vote Tally',
      message: `Friends and family voted (${groupSession.voterCount} total): Practical Elf (${groupSession.votes.practical}), Sentimental Elf (${groupSession.votes.sentimental}), Chaotic Elf (${groupSession.votes.chaotic}). Please factor this group vote into your final tie-breaking verdict.`,
      toneTag: 'Group Vote',
    };
    fetchVerdict(recipient, recommendations, [...debate, voteLine]);
  }, [debate, fetchVerdict, groupSession, recipient, recommendations]);

  const handleTogglePurchased = useCallback(
    (id?: string) => {
      const targetId = id || activeDossierId;
      if (!targetId) return;
      setSavedDossiers((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item;
          const nextPurchased = !item.purchased;
          return {
            ...item,
            purchased: nextPurchased,
            checklist: {
              bought: nextPurchased,
              wrapped: item.checklist?.wrapped ?? false,
              cardWritten: item.checklist?.cardWritten ?? Boolean(item.giftNote),
            },
          };
        })
      );
    },
    [activeDossierId]
  );

  const handleToggleChecklistById = useCallback(
    (id: string, key: keyof GiftChecklistState) => {
      setSavedDossiers((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const currentChecklist = {
            bought: item.checklist?.bought ?? item.purchased,
            wrapped: item.checklist?.wrapped ?? false,
            cardWritten: item.checklist?.cardWritten ?? Boolean(item.giftNote),
          };
          const nextValue = !currentChecklist[key];
          return {
            ...item,
            purchased: key === 'bought' ? nextValue : item.purchased,
            checklist: {
              ...currentChecklist,
              [key]: nextValue,
            },
          };
        })
      );
    },
    []
  );

  const handleToggleChecklistItem = useCallback(
    (key: keyof GiftChecklistState) => {
      if (!activeDossierId) return;
      handleToggleChecklistById(activeDossierId, key);
    },
    [activeDossierId, handleToggleChecklistById]
  );

  const handleToggleBlindMode = useCallback(() => {
    setIsBlindMode((prev) => {
      if (!prev) {
        setBlindOrder(createShuffledOrder());
      }
      return !prev;
    });
  }, []);

  const handleDeleteDossier = useCallback(
    (id: string) => {
      setSavedDossiers((prev) => prev.filter((item) => item.id !== id));
      if (activeDossierId === id) {
        setActiveDossierId(null);
      }
    },
    [activeDossierId]
  );

  const handleLoadDossier = useCallback((dossier: SavedGiftDossier) => {
    debateAbortRef.current?.abort();
    setRecipient(dossier.recipient);
    setRecommendations(dossier.recommendations);
    setDebate(dossier.debate);
    setVerdict(dossier.verdict);
    setIsVerdictUnwrapped(true);
    setElfReactions({});
    setWrappingPlan(dossier.wrappingPlan ?? null);
    setDuoBundle(dossier.duoBundle ?? null);
    setGiftNote(dossier.giftNote ?? null);
    setCustomPersonalization(dossier.customPersonalization ?? null);
    setGroundedProducts(null);
    setGroupSession(null);
    setActiveDossierId(dossier.id);
    setRecError(null);
    setDebateError(null);
    setVerdictError(null);
    setScreen('verdict');
    scrollToTop();
  }, []);

  const activeDossier = useMemo(() => {
    if (!activeDossierId) return null;
    return savedDossiers.find((d) => d.id === activeDossierId) ?? null;
  }, [activeDossierId, savedDossiers]);

  const activeDossierPurchased = Boolean(activeDossier?.purchased);

  const activeChecklist = useMemo(
    () => ({
      bought: activeDossier?.checklist?.bought ?? activeDossierPurchased,
      wrapped: activeDossier?.checklist?.wrapped ?? false,
      cardWritten:
        activeDossier?.checklist?.cardWritten ?? Boolean(giftNote),
    }),
    [activeDossier, activeDossierPurchased, giftNote]
  );

  const handleStartAnother = () => {
    debateAbortRef.current?.abort();
    if (window.location.search.includes('session=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setRecipient(EMPTY_PROFILE);
    setRecommendations([]);
    setDebate([]);
    setVerdict(null);
    setIsVerdictUnwrapped(false);
    setElfReactions({});
    setPriorityWeights(DEFAULT_WEIGHTS);
    setLastVerdictWeightsKey('');
    setIsBlindMode(false);
    setBlindOrder(createShuffledOrder());
    setGroundedProducts(null);
    setGiftNote(null);
    setWrappingPlan(null);
    setDuoBundle(null);
    setCustomPersonalization(null);
    setActiveDossierId(null);
    setGroupSession(null);
    setUserVotedElfId(null);
    setRecError(null);
    setRerollError(null);
    setDebateError(null);
    setVerdictError(null);
    setProductSearchError(null);
    setNoteError(null);
    setWrappingError(null);
    setDuoError(null);
    setPersonalizeError(null);
    setSessionError(null);
    setScreen('form');
    scrollToTop();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-hidden">
        <SnowfallCanvas />

        <WorkshopHeader
          currentScreen={screen}
          unlockedScreens={unlockedScreens}
          savedCount={savedDossiers.length}
          onNavigate={handleNavigate}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onStartNew={handleStartAnother}
        />

        <SavedHistoryDrawer
          isOpen={isHistoryOpen}
          dossiers={savedDossiers}
          seasonalBudget={seasonalBudget}
          onUpdateSeasonalBudget={setSeasonalBudget}
          onClose={() => setIsHistoryOpen(false)}
          onLoadDossier={handleLoadDossier}
          onTogglePurchased={(id) => handleTogglePurchased(id)}
          onToggleChecklistById={handleToggleChecklistById}
          onDeleteDossier={handleDeleteDossier}
        />

        <main className="relative z-10 flex-1">
          <AnimatePresence mode="wait">
            {screen === 'landing' && (
              <motion.div
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <LandingScreen
                  onStart={() => handleNavigate('form')}
                  onQuickDemo={() => fetchRecommendations(DEMO_QUICK_PROFILE)}
                />
              </motion.div>
            )}

            {screen === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <GiftFormScreen
                  initialProfile={recipient}
                  isLoading={isRecLoading}
                  error={recError}
                  onSubmit={fetchRecommendations}
                  onRetry={() => fetchRecommendations(recipient)}
                />
              </motion.div>
            )}

            {screen === 'recommendations' && (
              <motion.div
                key="recommendations"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <RecommendationsScreen
                  recipient={recipient}
                  recommendations={recommendations}
                  isLoading={isRecLoading}
                  error={recError}
                  rerollingElfId={rerollingElfId}
                  rerollError={rerollError}
                  elfReactions={elfReactions}
                  isBlindMode={isBlindMode}
                  blindOrder={blindOrder}
                  groupSession={groupSession}
                  isCreatingSession={isCreatingSession}
                  sessionError={sessionError}
                  userVotedElfId={userVotedElfId}
                  isVoting={isVoting}
                  onBackToForm={() => handleNavigate('form')}
                  onStartDebate={() => {
                    if (debate.length > 0 && !debateError) {
                      handleNavigate('debate');
                    } else {
                      streamDebate(recipient, recommendations);
                    }
                  }}
                  onRetry={() => fetchRecommendations(recipient)}
                  onAskElvesAgain={() =>
                    fetchRecommendations(recipient, {
                      forceRefresh: true,
                      excludeGifts: recommendations.map(
                        (r) => r.giftRecommendation
                      ),
                    })
                  }
                  onRerollElf={handleRerollElf}
                  onReactElf={handleReactElf}
                  onToggleBlindMode={handleToggleBlindMode}
                  onCreateGroupVote={handleCreateGroupVote}
                  onCastGroupVote={handleCastGroupVote}
                  onRefreshGroupVote={handleRefreshGroupVote}
                  onSantaBreakTie={handleSantaBreakTie}
                />
              </motion.div>
            )}

            {screen === 'debate' && (
              <motion.div
                key="debate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <DebateScreen
                  recipient={recipient}
                  recommendations={recommendations}
                  transcript={debate}
                  activeSpeakerId={activeSpeakerId}
                  isStreaming={isDebateStreaming}
                  error={debateError}
                  isBlindMode={isBlindMode}
                  blindOrder={blindOrder}
                  priorityWeights={priorityWeights}
                  onChangePriorityWeights={setPriorityWeights}
                  onToggleBlindMode={handleToggleBlindMode}
                  onBackToPicks={() => handleNavigate('recommendations')}
                  onAskChallenge={(question, targetElfId) =>
                    streamDebate(recipient, recommendations, {
                      userChallenge: question,
                      targetElfId,
                      existingTranscript: debate,
                    })
                  }
                  onRetryDebate={() => streamDebate(recipient, recommendations)}
                  onSummonSanta={() => {
                    const currentKey = JSON.stringify(priorityWeights);
                    if (
                      verdict &&
                      !verdictError &&
                      lastVerdictWeightsKey === currentKey
                    ) {
                      handleNavigate('verdict');
                    } else {
                      fetchVerdict(
                        recipient,
                        recommendations,
                        debate,
                        priorityWeights
                      );
                    }
                  }}
                />
              </motion.div>
            )}

            {screen === 'verdict' && (
              <motion.div
                key="verdict"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <VerdictScreen
                  recipient={recipient}
                  verdict={verdict}
                  isLoading={isVerdictLoading}
                  error={verdictError}
                  isUnwrapped={isVerdictUnwrapped}
                  isBlindMode={isBlindMode}
                  blindOrder={blindOrder}
                  elfReactions={elfReactions}
                  onUnwrap={() => setIsVerdictUnwrapped(true)}
                  groundedProducts={groundedProducts}
                  isSearchingProducts={isSearchingProducts}
                  productSearchError={productSearchError}
                  wrappingPlan={wrappingPlan}
                  isWrappingLoading={isWrappingLoading}
                  wrappingError={wrappingError}
                  duoBundle={duoBundle}
                  isDuoLoading={isDuoLoading}
                  duoError={duoError}
                  customPersonalization={customPersonalization}
                  isPersonalizing={isPersonalizing}
                  personalizeError={personalizeError}
                  isPurchased={activeDossierPurchased}
                  onTogglePurchased={() => handleTogglePurchased()}
                  onSearchProducts={handleSearchProducts}
                  onGenerateWrapping={handleGenerateWrapping}
                  onGenerateDuo={handleGenerateDuo}
                  onGeneratePersonalization={handleGeneratePersonalization}
                  onUpdatePersonalization={setCustomPersonalization}
                  onBackToDebate={() => handleNavigate('debate')}
                  onProceedToShare={() => handleNavigate('share')}
                  onRetry={() =>
                    fetchVerdict(
                      recipient,
                      recommendations,
                      debate,
                      priorityWeights
                    )
                  }
                />
              </motion.div>
            )}

            {screen === 'share' && verdict && (
              <motion.div
                key="share"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ShareScreen
                  recipient={recipient}
                  recommendations={recommendations}
                  verdict={verdict}
                  groundedProducts={groundedProducts}
                  isSearchingProducts={isSearchingProducts}
                  productSearchError={productSearchError}
                  giftNote={giftNote}
                  isNoteLoading={isNoteLoading}
                  noteError={noteError}
                  wrappingPlan={wrappingPlan}
                  isWrappingLoading={isWrappingLoading}
                  wrappingError={wrappingError}
                  duoBundle={duoBundle}
                  isDuoLoading={isDuoLoading}
                  duoError={duoError}
                  customPersonalization={customPersonalization}
                  isPersonalizing={isPersonalizing}
                  personalizeError={personalizeError}
                  isPurchased={activeDossierPurchased}
                  checklist={activeChecklist}
                  onToggleChecklistItem={handleToggleChecklistItem}
                  onTogglePurchased={() => handleTogglePurchased()}
                  onSearchProducts={handleSearchProducts}
                  onGenerateNote={handleGenerateNote}
                  onUpdateNote={handleUpdateNote}
                  onGenerateWrapping={handleGenerateWrapping}
                  onGenerateDuo={handleGenerateDuo}
                  onGeneratePersonalization={handleGeneratePersonalization}
                  onUpdatePersonalization={setCustomPersonalization}
                  onStartAnother={handleStartAnother}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="relative z-10 border-t border-[#dab358]/10 bg-[#04120d]/75">
          <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-2 px-4 py-5 text-xs text-[#b3c7be] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <span className="font-display text-sm text-[#f6f2e8]">
              Santa&apos;s Workshop AI
            </span>
            <span>
              Three Elves. Three Opinions. One Perfect Gift. · Price figures are
              AI estimates, not live retail quotes.
            </span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
