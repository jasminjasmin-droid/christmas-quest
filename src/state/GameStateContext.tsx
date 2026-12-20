import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENTS, EASTER_EGGS, NPC_RIVALS, getHeroLevel, getHeroTitle } from '../data/questData';
import {
  LeaderboardEntry,
  MissionId,
  MissionProgress,
  PlayerProfile,
  RankGrade,
  SaveData,
} from '../types/game';
import { soundEngine } from '../audio/soundEngine';

const STORAGE_KEY = 'christmas_quest_north_pole_save_v2';

const DEFAULT_MISSIONS: Record<MissionId, MissionProgress> = {
  'gift-rush': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
  'memory-match': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
  'snowy-run': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
  'secret-code': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
  'santas-workshop': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
  'final-restoration': { completed: false, highScore: 0, bestRank: '-', attempts: 0 },
};

const DEFAULT_SAVE: SaveData = {
  profile: {
    name: 'Star Seeker',
    avatarId: 'apprentice',
    difficulty: 'medium',
    registered: false,
    createdAt: new Date().toISOString(),
    sleighTrailSkin: 'classic',
  },
  missions: DEFAULT_MISSIONS,
  unlockedAchievements: [],
  foundEasterEggs: [],
  bonusScore: 0,
  christmasRestored: false,
  musicMuted: false,
  sfxMuted: false,
  santaInteractions: 0,
  elvesClicked: [],
  unlockAllMode: false,
  hasSeenQuickGuide: false,
};

const RANK_ORDER: Record<RankGrade, number> = { S: 4, A: 3, B: 2, C: 1, '-': 0 };

export interface ToastNotice {
  id: string;
  title: string;
  subtitle: string;
  iconKey: string;
  tone: 'gold' | 'icy' | 'pink';
}

interface GameContextValue {
  save: SaveData;
  starsCollected: number;
  allFiveShardsCollected: boolean;
  totalScore: number;
  heroTitle: string;
  heroLevel: number;
  leaderboard: LeaderboardEntry[];
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  updateProfile: (patch: Partial<PlayerProfile>) => void;
  isMissionUnlocked: (id: MissionId) => boolean;
  toggleUnlockAllMode: () => void;
  recordMissionResult: (
    missionId: MissionId,
    opts: { score: number; completed: boolean; rank: RankGrade; achievementIds?: string[] }
  ) => void;
  unlockAchievement: (achievementId: string) => void;
  discoverEasterEgg: (eggId: string) => void;
  registerSantaTap: () => void;
  registerElfClick: (elfName: string) => void;
  toggleMusicMute: () => void;
  toggleSfxMute: () => void;
  markQuickGuideSeen: () => void;
  resetProgress: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function loadInitialSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      profile: { ...DEFAULT_SAVE.profile, ...(parsed.profile || {}) },
      missions: { ...DEFAULT_MISSIONS, ...(parsed.missions || {}) },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      foundEasterEggs: Array.isArray(parsed.foundEasterEggs) ? parsed.foundEasterEggs : [],
      elvesClicked: Array.isArray(parsed.elvesClicked) ? parsed.elvesClicked : [],
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export const GameStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [save, setSave] = useState<SaveData>(loadInitialSave);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // ignore storage errors
    }
  }, [save]);

  useEffect(() => {
    soundEngine.setMusicMuted(save.musicMuted);
    soundEngine.setSfxMuted(save.sfxMuted);
  }, [save.musicMuted, save.sfxMuted]);

  const pushToast = useCallback((toast: Omit<ToastNotice, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const unlockAchievement = useCallback(
    (achievementId: string) => {
      const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
      if (!def) return;
      setSave((prev) => {
        if (prev.unlockedAchievements.includes(achievementId)) return prev;
        soundEngine.playSecretChime();
        pushToast({
          title: `Badge Unlocked: ${def.title}`,
          subtitle: `+${def.points} Star Dust · ${def.description}`,
          iconKey: def.iconKey,
          tone: 'gold',
        });
        return {
          ...prev,
          unlockedAchievements: [...prev.unlockedAchievements, achievementId],
          bonusScore: prev.bonusScore + def.points,
        };
      });
    },
    [pushToast]
  );

  const discoverEasterEgg = useCallback(
    (eggId: string) => {
      const egg = EASTER_EGGS.find((e) => e.id === eggId);
      if (!egg) return;
      setSave((prev) => {
        if (prev.foundEasterEggs.includes(eggId)) return prev;
        soundEngine.playSecretChime();
        pushToast({
          title: `Secret Found: ${egg.title}!`,
          subtitle: egg.rewardText,
          iconKey: 'star',
          tone: 'pink',
        });

        let nextSkin = prev.profile.sleighTrailSkin;
        if (eggId === 'cookie-plate') nextSkin = 'golden-cocoa';
        if (eggId === 'shooting-star') nextSkin = 'aurora-prism';

        const extraAchievements = [...prev.unlockedAchievements];
        let extraPoints = egg.bonusPoints;

        if (eggId === 'cookie-plate' && !extraAchievements.includes('cookie-connoisseur')) {
          const ach = ACHIEVEMENTS.find((a) => a.id === 'cookie-connoisseur');
          extraAchievements.push('cookie-connoisseur');
          if (ach) extraPoints += ach.points;
        }
        if (eggId === 'shooting-star' && !extraAchievements.includes('aurora-whisperer')) {
          const ach = ACHIEVEMENTS.find((a) => a.id === 'aurora-whisperer');
          extraAchievements.push('aurora-whisperer');
          if (ach) extraPoints += ach.points;
        }

        return {
          ...prev,
          foundEasterEggs: [...prev.foundEasterEggs, eggId],
          unlockedAchievements: extraAchievements,
          bonusScore: prev.bonusScore + extraPoints,
          profile: {
            ...prev.profile,
            sleighTrailSkin: nextSkin,
          },
        };
      });
    },
    [pushToast]
  );

  const recordMissionResult = useCallback(
    (
      missionId: MissionId,
      opts: { score: number; completed: boolean; rank: RankGrade; achievementIds?: string[] }
    ) => {
      setSave((prev) => {
        const current = prev.missions[missionId];
        const nextHigh = Math.max(current.highScore, opts.score);
        const nextRank =
          RANK_ORDER[opts.rank] > RANK_ORDER[current.bestRank] ? opts.rank : current.bestRank;
        const wasCompleted = current.completed;
        const nowCompleted = wasCompleted || opts.completed;

        const nextMissions: Record<MissionId, MissionProgress> = {
          ...prev.missions,
          [missionId]: {
            completed: nowCompleted,
            highScore: nextHigh,
            bestRank: nextRank,
            attempts: current.attempts + 1,
            lastPlayedAt: new Date().toISOString(),
          },
        };

        const coreIds: MissionId[] = [
          'gift-rush',
          'memory-match',
          'snowy-run',
          'secret-code',
          'santas-workshop',
        ];
        const shardCount = coreIds.filter((id) => nextMissions[id].completed).length;

        const nextAchievements = [...prev.unlockedAchievements];
        let bonusAdd = 0;

        const tryGrant = (id: string) => {
          if (!nextAchievements.includes(id)) {
            const def = ACHIEVEMENTS.find((a) => a.id === id);
            if (def) {
              nextAchievements.push(id);
              bonusAdd += def.points;
              pushToast({
                title: `Badge Unlocked: ${def.title}`,
                subtitle: `+${def.points} Star Dust`,
                iconKey: def.iconKey,
                tone: 'gold',
              });
            }
          }
        };

        if (shardCount >= 1) tryGrant('first-spark');
        if (shardCount >= 5) tryGrant('star-forger');
        if (missionId === 'final-restoration' && opts.completed) tryGrant('savior-of-christmas');
        (opts.achievementIds || []).forEach(tryGrant);

        return {
          ...prev,
          missions: nextMissions,
          unlockedAchievements: nextAchievements,
          bonusScore: prev.bonusScore + bonusAdd,
          christmasRestored:
            prev.christmasRestored || (missionId === 'final-restoration' && opts.completed),
        };
      });
    },
    [pushToast]
  );

  const updateProfile = useCallback((patch: Partial<PlayerProfile>) => {
    setSave((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const isMissionUnlocked = useCallback(
    (id: MissionId) => {
      if (id === 'gift-rush') return true;
      if (save.unlockAllMode && id !== 'final-restoration') return true;
      if (id === 'memory-match') return save.missions['gift-rush'].completed;
      if (id === 'snowy-run') return save.missions['memory-match'].completed;
      if (id === 'secret-code') return save.missions['snowy-run'].completed;
      if (id === 'santas-workshop') return save.missions['secret-code'].completed;
      // Secret final mission unlocks only when all 5 shards are collected
      const coreIds: MissionId[] = [
        'gift-rush',
        'memory-match',
        'snowy-run',
        'secret-code',
        'santas-workshop',
      ];
      return coreIds.every((m) => save.missions[m].completed);
    },
    [save.missions, save.unlockAllMode]
  );

  const toggleUnlockAllMode = useCallback(() => {
    soundEngine.playClick();
    setSave((prev) => ({ ...prev, unlockAllMode: !prev.unlockAllMode }));
  }, []);

  const registerSantaTap = useCallback(() => {
    soundEngine.playSantaHoHo();
    setSave((prev) => ({
      ...prev,
      santaInteractions: prev.santaInteractions + 1,
    }));
  }, []);

  const registerElfClick = useCallback(
    (elfName: string) => {
      soundEngine.playClick();
      setSave((prev) => {
        if (prev.elvesClicked.includes(elfName)) return prev;
        const nextElves = [...prev.elvesClicked, elfName];
        const nextAch = [...prev.unlockedAchievements];
        let bonus = 0;
        if (nextElves.length >= 3 && !nextAch.includes('elf-squad')) {
          const def = ACHIEVEMENTS.find((a) => a.id === 'elf-squad');
          if (def) {
            nextAch.push('elf-squad');
            bonus = def.points;
            soundEngine.playSecretChime();
            pushToast({
              title: `Badge Unlocked: ${def.title}`,
              subtitle: `+${def.points} Star Dust · All 3 workshop elves met!`,
              iconKey: def.iconKey,
              tone: 'icy',
            });
          }
        }
        return {
          ...prev,
          elvesClicked: nextElves,
          unlockedAchievements: nextAch,
          bonusScore: prev.bonusScore + bonus,
        };
      });
    },
    [pushToast]
  );

  const toggleMusicMute = useCallback(() => {
    soundEngine.initOnGesture();
    setSave((prev) => ({ ...prev, musicMuted: !prev.musicMuted }));
  }, []);

  const toggleSfxMute = useCallback(() => {
    soundEngine.initOnGesture();
    setSave((prev) => ({ ...prev, sfxMuted: !prev.sfxMuted }));
  }, []);

  const markQuickGuideSeen = useCallback(() => {
    setSave((prev) => (prev.hasSeenQuickGuide ? prev : { ...prev, hasSeenQuickGuide: true }));
  }, []);

  const resetProgress = useCallback(() => {
    setSave({
      ...DEFAULT_SAVE,
      profile: { ...DEFAULT_SAVE.profile, createdAt: new Date().toISOString() },
    });
  }, []);

  const starsCollected = useMemo(() => {
    const coreIds: MissionId[] = [
      'gift-rush',
      'memory-match',
      'snowy-run',
      'secret-code',
      'santas-workshop',
    ];
    return coreIds.filter((id) => save.missions[id]?.completed).length;
  }, [save.missions]);

  const allFiveShardsCollected = starsCollected === 5;

  const totalScore = useMemo(() => {
    const missionSum = Object.values(save.missions).reduce((acc, m) => acc + (m?.highScore || 0), 0);
    return missionSum + save.bonusScore;
  }, [save.missions, save.bonusScore]);

  const heroTitle = useMemo(
    () => getHeroTitle(starsCollected, save.christmasRestored),
    [starsCollected, save.christmasRestored]
  );

  const heroLevel = useMemo(
    () => getHeroLevel(totalScore, starsCollected, save.christmasRestored),
    [totalScore, starsCollected, save.christmasRestored]
  );

  const leaderboard = useMemo(() => {
    const playerEntry: LeaderboardEntry = {
      id: 'player',
      name: save.profile.name || 'Star Seeker',
      avatarId: save.profile.avatarId,
      totalScore,
      starsCollected,
      christmasRestored: save.christmasRestored,
      isPlayer: true,
      title: heroTitle,
    };
    return [...NPC_RIVALS, playerEntry].sort((a, b) => b.totalScore - a.totalScore);
  }, [save.profile, totalScore, starsCollected, save.christmasRestored, heroTitle]);

  const value: GameContextValue = {
    save,
    starsCollected,
    allFiveShardsCollected,
    totalScore,
    heroTitle,
    heroLevel,
    leaderboard,
    toasts,
    dismissToast,
    updateProfile,
    isMissionUnlocked,
    toggleUnlockAllMode,
    recordMissionResult,
    unlockAchievement,
    discoverEasterEgg,
    registerSantaTap,
    registerElfClick,
    toggleMusicMute,
    toggleSfxMute,
    markQuickGuideSeen,
    resetProgress,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGameState() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameState must be used within GameStateProvider');
  return ctx;
}
