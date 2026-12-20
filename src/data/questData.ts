import { AchievementDef, DifficultyLevel, EasterEggDef, LeaderboardEntry, MissionMeta, PlayerProfile } from '../types/game';

export const AVATAR_OPTIONS: Array<{
  id: PlayerProfile['avatarId'];
  label: string;
  frameClass: string;
  perk: string;
}> = [
  {
    id: 'apprentice',
    label: "Santa's Apprentice",
    frameClass: 'from-[#E63946] to-[#FFD166]',
    perk: 'Warm Cheer',
  },
  {
    id: 'frost-elf',
    label: 'Frost Workshop Elf',
    frameClass: 'from-[#8BE9FD] to-[#5425A8]',
    perk: 'Tinker Spark',
  },
  {
    id: 'reindeer-rider',
    label: 'Reindeer Sky Rider',
    frameClass: 'from-[#FF75B5] to-[#FFD166]',
    perk: 'Aurora Dash',
  },
  {
    id: 'star-keeper',
    label: 'Starlight Keeper',
    frameClass: 'from-[#FFD166] to-[#8BE9FD]',
    perk: 'Celestial Glow',
  },
];

export const DIFFICULTY_CONFIG: Record<
  DifficultyLevel,
  { label: string; badge: string; desc: string; scoreMult: number }
> = {
  easy: {
    label: 'Easy',
    badge: 'text-[#8BE9FD] border-[#8BE9FD]/40 bg-[#8BE9FD]/15',
    desc: 'Relaxed timers, slower obstacles & gentle pacing',
    scoreMult: 1.0,
  },
  medium: {
    label: 'Medium',
    badge: 'text-[#FFD166] border-[#FFD166]/40 bg-[#FFD166]/15',
    desc: 'Balanced arcade challenge & 1.25x score bonus',
    scoreMult: 1.25,
  },
  hard: {
    label: 'Hard',
    badge: 'text-[#FF75B5] border-[#FF75B5]/40 bg-[#FF75B5]/15',
    desc: 'Fast reflexes, tighter timers & 1.5x hero score bonus',
    scoreMult: 1.5,
  },
};

export const MISSIONS: MissionMeta[] = [
  {
    id: 'gift-rush',
    number: 1,
    title: "Santa's Gift Rush",
    subtitle: 'Sleigh Catcher Arcade',
    shardName: 'Shard of Generosity',
    shardColor: '#FF75B5',
    difficulty: 'Wave Arcade · Escalating Speed',
    npcHost: 'Santa Claus',
    storyBrief:
      "Santa's gift delivery system malfunctioned! Catch falling gifts before the timer ends while dodging coal and falling icicles.",
    controlsHint: 'Arrow Keys / A-D, Mouse/Touch Drag, or Mobile Buttons',
    accentGradient: 'from-[#E63946] via-[#FF75B5] to-[#FFD166]',
    badgeColor: '#FF75B5',
  },
  {
    id: 'memory-match',
    number: 2,
    title: 'Elf Memory Match',
    subtitle: 'Enchanted Card Vault',
    shardName: 'Shard of Wonder',
    shardColor: '#8BE9FD',
    difficulty: 'Card Puzzle · Moves & Timer',
    npcHost: 'Pip the Toymaker',
    storyBrief:
      'The elves forgot where they stored the magical Christmas ingredients! Flip and pair all enchanted symbols before time runs out.',
    controlsHint: 'Click or Tap cards to flip · Track moves & use Elf Peek',
    accentGradient: 'from-[#8BE9FD] via-[#5425A8] to-[#FF75B5]',
    badgeColor: '#8BE9FD',
  },
  {
    id: 'snowy-run',
    number: 3,
    title: "Rudolph's Snowy Run",
    subtitle: 'Forest Endless Runner',
    shardName: 'Shard of Courage',
    shardColor: '#FFD166',
    difficulty: 'Endless Dash · Speed Scaling',
    npcHost: 'Rudolph',
    storyBrief:
      'Sprint with Rudolph through the snowy North Pole forest! Leap over snow-covered rocks, pine trees, and barriers while gathering magical stars.',
    controlsHint: 'Space / W / Up / Mobile Jump (Double Jump!) · Down to Duck',
    accentGradient: 'from-[#FFD166] via-[#FF75B5] to-[#5425A8]',
    badgeColor: '#FFD166',
  },
  {
    id: 'secret-code',
    number: 4,
    title: 'The Secret Christmas Code',
    subtitle: 'Riddle & Logic Vault',
    shardName: 'Shard of Wisdom',
    shardColor: '#C084FC',
    difficulty: '10 Randomized Riddles & Logic',
    npcHost: 'Tinsel the Archivist',
    storyBrief:
      'A mysterious frozen vault guards the fourth Star fragment! Solve 10 randomized Christmas riddles, logic puzzles, and patterns with explanations.',
    controlsHint: 'Select multiple-choice answers · Use limited Hint Crystals wisely',
    accentGradient: 'from-[#5425A8] via-[#FF75B5] to-[#8BE9FD]',
    badgeColor: '#C084FC',
  },
  {
    id: 'santas-workshop',
    number: 5,
    title: "Santa's Workshop",
    subtitle: 'Toy Assembly Rush',
    shardName: 'Shard of Joy',
    shardColor: '#34D399',
    difficulty: 'Multi-Order Rush · Precision',
    npcHost: 'Jingle the Foreman',
    storyBrief:
      "Children's letters are piling up! Assemble matching toys, festive paints, and magical charms before the wish tickets expire.",
    controlsHint: 'Select Toy, Paint & Magic Charm, then click Wrap & Ship!',
    accentGradient: 'from-[#E63946] via-[#FFD166] to-[#8BE9FD]',
    badgeColor: '#FFD166',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-spark',
    title: 'First Starlight Spark',
    description: 'Recover your very first missing Christmas Star fragment.',
    iconKey: 'star',
    points: 150,
    rarity: 'common',
  },
  {
    id: 'combo-claus',
    title: 'Combo Claus',
    description: "Reach a 10x gift streak in Santa's Gift Rush.",
    iconKey: 'gift',
    points: 250,
    rarity: 'rare',
  },
  {
    id: 'sharp-memory',
    title: 'Frost-Sharp Mind',
    description: 'Complete Elf Memory Match with at least 15 seconds remaining.',
    iconKey: 'snowflake',
    points: 250,
    rarity: 'rare',
  },
  {
    id: 'sky-dasher',
    title: 'Aurora Sky Dasher',
    description: "Score 1,200+ points in Rudolph's Snowy Run.",
    iconKey: 'reindeer',
    points: 300,
    rarity: 'epic',
  },
  {
    id: 'master-cryptographer',
    title: 'Vault Cryptographer',
    description: 'Answer 9 or more questions right in The Secret Christmas Code.',
    iconKey: 'key',
    points: 350,
    rarity: 'epic',
  },
  {
    id: 'master-toymaker',
    title: 'Grand Toymaker',
    description: "Complete Santa's Workshop with zero missed wish orders.",
    iconKey: 'toy',
    points: 350,
    rarity: 'epic',
  },
  {
    id: 'star-forger',
    title: 'Keeper of Five Shards',
    description: 'Collect all 5 Star fragments to unlock the Secret Aurora Sanctum.',
    iconKey: 'crown',
    points: 500,
    rarity: 'epic',
  },
  {
    id: 'savior-of-christmas',
    title: 'Legend of the North Pole',
    description: 'Defeat Boreal’s Frost Vortex and restore the Christmas Star!',
    iconKey: 'trophy',
    points: 1000,
    rarity: 'legendary',
  },
  {
    id: 'cookie-connoisseur',
    title: 'Midnight Cookie Raid',
    description: "Found Santa's hidden plate of warm milk & cookies in the village.",
    iconKey: 'cookie',
    secret: true,
    points: 200,
    rarity: 'rare',
  },
  {
    id: 'aurora-whisperer',
    title: 'Aurora Wishmaker',
    description: 'Caught the secret wishing comet above the North Pole sky.',
    iconKey: 'comet',
    secret: true,
    points: 250,
    rarity: 'rare',
  },
  {
    id: 'elf-squad',
    title: 'Best Friends with the Elves',
    description: 'Chatted with Pip, Tinsel, and Jingle in the North Pole village.',
    iconKey: 'elf',
    secret: true,
    points: 200,
    rarity: 'common',
  },
];

export const EASTER_EGGS: EasterEggDef[] = [
  {
    id: 'cookie-plate',
    title: "Santa's Midnight Cookies",
    clue: 'Inspect the cozy glow near Santa’s Workshop porch...',
    rewardText: 'Unlocked Golden Cocoa Sleigh Trail + 200 Star Dust!',
    bonusPoints: 200,
  },
  {
    id: 'shooting-star',
    title: 'Wishing Aurora Comet',
    clue: 'Look high in the midnight sky above the Aurora ribbons...',
    rewardText: 'Unlocked Aurora Prism Sleigh Trail + 250 Star Dust!',
    bonusPoints: 250,
  },
  {
    id: 'signpost-jingle',
    title: 'Enchanted Candy-Cane Post',
    clue: 'Tap the glowing North Pole signpost 5 times to ring the ancient bell.',
    rewardText: 'Discovered the Old Bell Blessing + 200 Star Dust!',
    bonusPoints: 200,
  },
];

export const NPC_RIVALS: LeaderboardEntry[] = [
  {
    id: 'npc-1',
    name: 'Commander Pip',
    avatarId: 'frost-elf',
    totalScore: 5400,
    starsCollected: 5,
    christmasRestored: true,
    title: 'Chief Toy Strategist',
  },
  {
    id: 'npc-2',
    name: 'Captain Comet',
    avatarId: 'reindeer-rider',
    totalScore: 4250,
    starsCollected: 5,
    christmasRestored: false,
    title: 'Aurora Sky Ace',
  },
  {
    id: 'npc-3',
    name: 'Tinsel Spark',
    avatarId: 'star-keeper',
    totalScore: 3150,
    starsCollected: 4,
    christmasRestored: false,
    title: 'Vault Loremaster',
  },
  {
    id: 'npc-4',
    name: 'Snowbell Holly',
    avatarId: 'apprentice',
    totalScore: 1850,
    starsCollected: 2,
    christmasRestored: false,
    title: 'Sleigh Scout',
  },
];

export function getHeroTitle(starsCount: number, restored: boolean): string {
  if (restored) return 'Legendary Hero of Christmas';
  if (starsCount >= 5) return 'Starlight Champion';
  if (starsCount >= 3) return 'Aurora Guardian';
  if (starsCount >= 1) return 'North Pole Adventurer';
  return 'Snowy Recruit';
}

export function getHeroLevel(totalScore: number, starsCount: number, restored: boolean): number {
  const base = 1 + starsCount + Math.floor(totalScore / 1500) + (restored ? 2 : 0);
  return Math.min(10, base);
}
