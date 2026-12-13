import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameId, MvpEntry, Player } from '../types/party';

const ROSTER_STORAGE_KEY = '@party_hub_roster_v1';
const MVP_STORAGE_KEY = '@party_hub_mvp_v1';
const META_STORAGE_KEY = '@party_hub_meta_v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export interface ClueHistoryRecord {
  word: string;
  usedAt: number;
}

export const QUICK_PRESET_NAMES = [
  'Aarav',
  'Diya',
  'Karthik',
  'Meera',
  'Rohan',
  'Ananya',
];

interface PartyContextValue {
  players: Player[];
  mvpMap: Record<string, MvpEntry>;
  gamesPlayed: number;
  usedClueWords: string[];
  usedDemonNames: string[];
  isHydrated: boolean;
  addPlayer: (name: string) => { ok: boolean; error?: string };
  removePlayer: (id: string) => void;
  movePlayer: (id: string, direction: 'up' | 'down') => void;
  applyQuickPreset: () => void;
  clearRoster: () => void;
  recordGamePoints: (gameId: GameId, pointsByPlayerId: Record<string, number>) => void;
  markClueUsed: (word: string) => void;
  markDemonUsed: (name: string) => void;
  resetLeaderboard: () => void;
  getSortedLeaderboard: () => Array<{ player: Player; entry: MvpEntry }>;
}

const PartyContext = createContext<PartyContextValue | undefined>(undefined);

function createPlayerId(name: string, indexOffset = 0): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'player';
  return `${slug}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${indexOffset}`;
}

export const PartyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [mvpMap, setMvpMap] = useState<Record<string, MvpEntry>>({});
  const [gamesPlayed, setGamesPlayed] = useState<number>(0);
  const [clueHistory, setClueHistory] = useState<ClueHistoryRecord[]>([]);
  const [usedDemonNames, setUsedDemonNames] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  const usedClueWords = useMemo(() => {
    const cutoff = Date.now() - THIRTY_DAYS_MS;
    return clueHistory.filter((c) => c.usedAt >= cutoff).map((c) => c.word);
  }, [clueHistory]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [rawRoster, rawMvp, rawMeta] = await Promise.all([
          AsyncStorage.getItem(ROSTER_STORAGE_KEY),
          AsyncStorage.getItem(MVP_STORAGE_KEY),
          AsyncStorage.getItem(META_STORAGE_KEY),
        ]);
        if (!mounted) return;
        if (rawRoster) {
          const parsed = JSON.parse(rawRoster) as Player[];
          if (Array.isArray(parsed)) setPlayers(parsed);
        }
        if (rawMvp) {
          const parsed = JSON.parse(rawMvp) as Record<string, MvpEntry>;
          if (parsed && typeof parsed === 'object') setMvpMap(parsed);
        }
        if (rawMeta) {
          const parsed = JSON.parse(rawMeta) as {
            gamesPlayed?: number;
            usedClueWords?: string[];
            clueHistory?: ClueHistoryRecord[];
            usedDemonNames?: string[];
          };
          if (typeof parsed.gamesPlayed === 'number') setGamesPlayed(parsed.gamesPlayed);
          const cutoff = Date.now() - THIRTY_DAYS_MS;
          if (Array.isArray(parsed.clueHistory)) {
            setClueHistory(
              parsed.clueHistory.filter(
                (item) =>
                  item &&
                  typeof item.word === 'string' &&
                  typeof item.usedAt === 'number' &&
                  item.usedAt >= cutoff
              )
            );
          } else if (Array.isArray(parsed.usedClueWords)) {
            const now = Date.now();
            setClueHistory(parsed.usedClueWords.map((word) => ({ word, usedAt: now })));
          }
          if (Array.isArray(parsed.usedDemonNames)) setUsedDemonNames(parsed.usedDemonNames);
        }
      } catch {
        // Ignore storage read errors in offline fallback
      } finally {
        if (mounted) setIsHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void AsyncStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(players)).catch(() => {});
  }, [players, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void AsyncStorage.setItem(MVP_STORAGE_KEY, JSON.stringify(mvpMap)).catch(() => {});
  }, [mvpMap, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void AsyncStorage.setItem(
      META_STORAGE_KEY,
      JSON.stringify({ gamesPlayed, clueHistory, usedClueWords, usedDemonNames })
    ).catch(() => {});
  }, [gamesPlayed, clueHistory, usedClueWords, usedDemonNames, isHydrated]);

  const addPlayer = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const name = rawName.trim();
      if (!name) {
        return { ok: false, error: 'Enter a player name.' };
      }
      if (name.length > 20) {
        return { ok: false, error: 'Name must be 20 characters or less.' };
      }
      const duplicate = players.some((p) => p.name.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        return { ok: false, error: `${name} is already in the roster.` };
      }
      if (players.length >= 14) {
        return { ok: false, error: 'Maximum 14 players supported.' };
      }
      const newPlayer: Player = { id: createPlayerId(name), name };
      setPlayers((prev) => [...prev, newPlayer]);
      return { ok: true };
    },
    [players]
  );

  const removePlayer = useCallback((id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const movePlayer = useCallback((id: string, direction: 'up' | 'down') => {
    setPlayers((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);
      return next;
    });
  }, []);

  const applyQuickPreset = useCallback(() => {
    const presetPlayers: Player[] = QUICK_PRESET_NAMES.map((name, idx) => ({
      id: createPlayerId(name, idx),
      name,
    }));
    setPlayers(presetPlayers);
  }, []);

  const clearRoster = useCallback(() => {
    setPlayers([]);
  }, []);

  const recordGamePoints = useCallback((gameId: GameId, pointsByPlayerId: Record<string, number>) => {
    setGamesPlayed((g) => g + 1);
    setMvpMap((prev) => {
      const next = { ...prev };
      for (const [playerId, pts] of Object.entries(pointsByPlayerId)) {
        const existing = next[playerId] ?? {
          playerId,
          totalPoints: 0,
          gamesPlayed: 0,
          pointsByGame: {},
        };
        next[playerId] = {
          playerId,
          totalPoints: existing.totalPoints + pts,
          gamesPlayed: existing.gamesPlayed + 1,
          pointsByGame: {
            ...existing.pointsByGame,
            [gameId]: (existing.pointsByGame[gameId] ?? 0) + pts,
          },
        };
      }
      return next;
    });
  }, []);

  const markClueUsed = useCallback((word: string) => {
    const now = Date.now();
    const cutoff = now - THIRTY_DAYS_MS;
    setClueHistory((prev) => {
      const fresh = prev.filter((item) => item.usedAt >= cutoff && item.word !== word);
      return [...fresh, { word, usedAt: now }];
    });
  }, []);

  const markDemonUsed = useCallback((name: string) => {
    setUsedDemonNames((prev) => {
      if (prev.includes(name)) return prev;
      return [...prev, name];
    });
  }, []);

  const resetLeaderboard = useCallback(() => {
    setMvpMap({});
    setGamesPlayed(0);
  }, []);

  const getSortedLeaderboard = useCallback(() => {
    return players
      .map((player) => ({
        player,
        entry: mvpMap[player.id] ?? {
          playerId: player.id,
          totalPoints: 0,
          gamesPlayed: 0,
          pointsByGame: {},
        },
      }))
      .sort((a, b) => b.entry.totalPoints - a.entry.totalPoints || b.entry.gamesPlayed - a.entry.gamesPlayed);
  }, [players, mvpMap]);

  const value = useMemo<PartyContextValue>(
    () => ({
      players,
      mvpMap,
      gamesPlayed,
      usedClueWords,
      usedDemonNames,
      isHydrated,
      addPlayer,
      removePlayer,
      movePlayer,
      applyQuickPreset,
      clearRoster,
      recordGamePoints,
      markClueUsed,
      markDemonUsed,
      resetLeaderboard,
      getSortedLeaderboard,
    }),
    [
      players,
      mvpMap,
      gamesPlayed,
      usedClueWords,
      usedDemonNames,
      isHydrated,
      addPlayer,
      removePlayer,
      movePlayer,
      applyQuickPreset,
      clearRoster,
      recordGamePoints,
      markClueUsed,
      markDemonUsed,
      resetLeaderboard,
      getSortedLeaderboard,
    ]
  );

  return <PartyContext.Provider value={value}>{children}</PartyContext.Provider>;
};

export function useParty(): PartyContextValue {
  const ctx = useContext(PartyContext);
  if (!ctx) {
    throw new Error('useParty must be used within a PartyProvider');
  }
  return ctx;
}
