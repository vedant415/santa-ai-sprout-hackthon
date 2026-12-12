import type { SavedGiftDossier } from '../types/workshop';

const STORAGE_KEY = 'santas_workshop_saved_dossiers_v1';
const VOTER_ID_KEY = 'santas_workshop_voter_id_v1';
const MAX_SAVED_DOSSIERS = 24;

function isValidSavedDossier(item: unknown): item is SavedGiftDossier {
  if (!item || typeof item !== 'object') return false;
  const d = item as Record<string, unknown>;
  if (typeof d.id !== 'string' || !d.id) return false;
  if (!d.recipient || typeof d.recipient !== 'object') return false;
  if (!d.verdict || typeof d.verdict !== 'object') return false;
  const v = d.verdict as Record<string, unknown>;
  const r = d.recipient as Record<string, unknown>;
  return (
    typeof r.recipientName === 'string' &&
    typeof v.selectedGift === 'string' &&
    (v.winningElfId === 'practical' ||
      v.winningElfId === 'sentimental' ||
      v.winningElfId === 'chaotic')
  );
}

export function loadSavedDossiers(): SavedGiftDossier[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSavedDossier).slice(0, MAX_SAVED_DOSSIERS);
  } catch {
    return [];
  }
}

export function persistSavedDossiers(dossiers: SavedGiftDossier[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(dossiers.slice(0, MAX_SAVED_DOSSIERS))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function getOrCreateVoterId(): string {
  try {
    const existing = localStorage.getItem(VOTER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VOTER_ID_KEY, generated);
    return generated;
  } catch {
    return `anon-${Date.now().toString(36)}`;
  }
}

export function getVotedSessions(): Record<string, string> {
  try {
    const raw = localStorage.getItem('santas_workshop_voted_sessions_v1');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

export function markSessionVoted(sessionId: string, elfId: string): void {
  try {
    const map = getVotedSessions();
    map[sessionId] = elfId;
    localStorage.setItem(
      'santas_workshop_voted_sessions_v1',
      JSON.stringify(map)
    );
  } catch {
    // ignore storage errors
  }
}

const SEASONAL_BUDGET_KEY = 'santas_workshop_seasonal_budget_v1';

export function loadSeasonalBudget(): number {
  try {
    const raw = localStorage.getItem(SEASONAL_BUDGET_KEY);
    if (!raw) return 300;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10_000_000) {
      return 300;
    }
    return Math.round(parsed);
  } catch {
    return 300;
  }
}

export function persistSeasonalBudget(amount: number): void {
  try {
    if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) return;
    localStorage.setItem(SEASONAL_BUDGET_KEY, String(Math.round(amount)));
  } catch {
    // ignore storage errors
  }
}
