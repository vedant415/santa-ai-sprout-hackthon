import { useCallback, useEffect, useRef, useState } from 'react';
import type { DebateTurn, ElfId } from '../types/workshop';
import { postJson } from '../utils/api';

interface AudioCacheEntry {
  audioBase64: string;
  mimeType: string;
}

export function useWorkshopAudio() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isQueuePlaying, setIsQueuePlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, AudioCacheEntry>>(new Map());
  const cancelledRef = useRef(false);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingId(null);
    setLoadingId(null);
    setIsQueuePlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const fetchAudio = useCallback(
    async (speaker: ElfId | 'santa', text: string): Promise<AudioCacheEntry> => {
      const key = `${speaker}:${text}`;
      const existing = cacheRef.current.get(key);
      if (existing) return existing;

      const data = await postJson<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>('/api/tts', { speaker, text });

      if (!data.audioBase64) {
        throw new Error(data.error || 'Could not generate character voice.');
      }
      const rawMime = data.mimeType || 'audio/wav';
      const safeMime = /^audio\/[a-z0-9.+-]+$/i.test(rawMime)
        ? rawMime
        : 'audio/wav';
      const entry = {
        audioBase64: data.audioBase64,
        mimeType: safeMime,
      };
      cacheRef.current.set(key, entry);
      return entry;
    },
    []
  );

  const playClip = useCallback(
    (entry: AudioCacheEntry): Promise<void> =>
      new Promise((resolve, reject) => {
        const audio = new Audio(`data:${entry.mimeType};base64,${entry.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => {
          audioRef.current = null;
          resolve();
        };
        audio.onerror = () => {
          audioRef.current = null;
          reject(new Error('Audio playback failed in browser.'));
        };
        audio.play().catch(reject);
      }),
    []
  );

  const speak = useCallback(
    async (id: string, speaker: ElfId | 'santa', text: string) => {
      if (playingId === id) {
        stop();
        return;
      }
      stop();
      cancelledRef.current = false;
      setAudioError(null);
      setLoadingId(id);

      try {
        const entry = await fetchAudio(speaker, text);
        if (cancelledRef.current) return;
        setLoadingId(null);
        setPlayingId(id);
        await playClip(entry);
        if (!cancelledRef.current) {
          setPlayingId(null);
        }
      } catch (err) {
        if (!cancelledRef.current) {
          setAudioError(
            err instanceof Error ? err.message : 'Unable to play voice audio.'
          );
          setLoadingId(null);
          setPlayingId(null);
        }
      }
    },
    [fetchAudio, playClip, playingId, stop]
  );

  const playQueue = useCallback(
    async (turns: DebateTurn[]) => {
      if (isQueuePlaying) {
        stop();
        return;
      }
      if (turns.length === 0) return;

      stop();
      cancelledRef.current = false;
      setAudioError(null);
      setIsQueuePlaying(true);

      try {
        for (const turn of turns) {
          if (cancelledRef.current) break;
          setLoadingId(turn.id);
          const entry = await fetchAudio(turn.elfId, turn.message);
          if (cancelledRef.current) break;
          setLoadingId(null);
          setPlayingId(turn.id);
          await playClip(entry);
        }
      } catch (err) {
        if (!cancelledRef.current) {
          setAudioError(
            err instanceof Error ? err.message : 'Debate audio playback interrupted.'
          );
        }
      } finally {
        if (!cancelledRef.current) {
          setLoadingId(null);
          setPlayingId(null);
          setIsQueuePlaying(false);
        }
      }
    },
    [fetchAudio, isQueuePlaying, playClip, stop]
  );

  return {
    playingId,
    loadingId,
    isQueuePlaying,
    audioError,
    speak,
    playQueue,
    stop,
  };
}
