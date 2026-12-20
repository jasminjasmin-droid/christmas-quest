export type MissionId =
  | 'gift-rush'
  | 'memory-match'
  | 'snowy-run'
  | 'secret-code'
  | 'santas-workshop'
  | 'final-restoration';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type RankGrade = 'S' | 'A' | 'B' | 'C' | '-';

export interface MissionProgress {
  completed: boolean;
  highScore: number;
  bestRank: RankGrade;
  attempts: number;
  lastPlayedAt?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  secret?: boolean;
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface EasterEggDef {
  id: string;
  title: string;
  clue: string;
  rewardText: string;
  bonusPoints: number;
}

export interface PlayerProfile {
  name: string;
  avatarId: 'apprentice' | 'frost-elf' | 'reindeer-rider' | 'star-keeper';
  difficulty: DifficultyLevel;
  registered: boolean;
  createdAt: string;
  sleighTrailSkin: 'classic' | 'golden-cocoa' | 'aurora-prism';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarId: PlayerProfile['avatarId'];
  totalScore: number;
  starsCollected: number;
  christmasRestored: boolean;
  isPlayer?: boolean;
  title: string;
}

export interface MissionMeta {
  id: MissionId;
  number: number;
  title: string;
  subtitle: string;
  shardName: string;
  shardColor: string;
  difficulty: string;
  npcHost: string;
  storyBrief: string;
  controlsHint: string;
  accentGradient: string;
  badgeColor: string;
}

export interface SaveData {
  profile: PlayerProfile;
  missions: Record<MissionId, MissionProgress>;
  unlockedAchievements: string[];
  foundEasterEggs: string[];
  bonusScore: number;
  christmasRestored: boolean;
  musicMuted: boolean;
  sfxMuted: boolean;
  santaInteractions: number;
  elvesClicked: string[];
  unlockAllMode: boolean;
  hasSeenQuickGuide: boolean;
}
