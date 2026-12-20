import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Check,
  Compass,
  Crown,
  HelpCircle,
  KeyRound,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS, AVATAR_OPTIONS, DIFFICULTY_CONFIG, EASTER_EGGS } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { DifficultyLevel, PlayerProfile } from '../types/game';
import { AvatarArt, ChristmasStarArt, ElfArt, SymbolArt, ToyArt } from './ChristmasArt';

interface ModalBackdropProps {
  onClose: () => void;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalBackdropProps> = ({ onClose, title, icon, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md"
    onClick={onClose}
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={(e) => e.stopPropagation()}
      className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/20 bg-gradient-to-b from-[#231559] to-[#10143D] p-5 shadow-2xl sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          {icon}
          <h2 className="font-display text-lg font-bold text-white sm:text-xl">{title}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </motion.div>
  </div>
);

export const BadgeGlyph: React.FC<{ iconKey: string; className?: string }> = ({
  iconKey,
  className = 'h-7 w-7',
}) => {
  switch (iconKey) {
    case 'star':
    case 'comet':
      return <ChristmasStarArt className={className} glowing={false} />;
    case 'gift':
      return <SymbolArt symbol="gift" className={className} />;
    case 'snowflake':
      return <SymbolArt symbol="snowflake" className={className} />;
    case 'reindeer':
      return <SymbolArt symbol="reindeer" className={className} />;
    case 'elf':
      return <ElfArt className={className} />;
    case 'toy':
      return <ToyArt toyId="bear" paintHex="#FF75B5" className={className} />;
    case 'key':
      return <KeyRound className={`${className} text-[#FFD166]`} />;
    case 'crown':
      return <Crown className={`${className} text-[#FFD166]`} />;
    case 'trophy':
      return <Trophy className={`${className} text-[#FFD166]`} />;
    default:
      return <Sparkles className={`${className} text-[#8BE9FD]`} />;
  }
};

export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell
    onClose={onClose}
    title="How to Play – Christmas Quest"
    icon={<HelpCircle className="h-5 w-5 text-[#8BE9FD]" />}
  >
    <div className="space-y-4 text-xs leading-relaxed text-[#E2ECFF] sm:text-sm">
      <div className="rounded-2xl border border-[#FFD166]/35 bg-[#10143D]/80 p-4">
        <div className="font-display text-sm font-bold text-[#FFD166]">
          The Story &amp; Goal
        </div>
        <p className="mt-1">
          The magical Christmas Star has shattered into five glowing fragments! Complete all five
          North Pole missions in order (or enable Free Play on the Dashboard) to collect every
          fragment and unlock the secret final boss mission: <strong>The Aurora Sanctum</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="font-bold text-[#FF75B5]">1. Santa&apos;s Gift Rush</div>
          <p className="mt-1 text-xs">
            Steer Santa&apos;s sleigh with Arrow Keys, A/D, mouse drag, or touch buttons. Catch gifts
            and power-ups while avoiding coal and icicles before the timer ends!
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="font-bold text-[#8BE9FD]">2. Elf Memory Match</div>
          <p className="mt-1 text-xs">
            Flip enchanted Christmas cards to pair matching symbols in as few moves as possible before
            the countdown expires.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="font-bold text-[#FFD166]">3. Rudolph&apos;s Snowy Run</div>
          <p className="mt-1 text-xs">
            Press Space/Up or tap Jump (double-jump!) to leap over rocks, trees, and barriers while
            collecting magical stars.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="font-bold text-[#C084FC]">4. The Secret Christmas Code</div>
          <p className="mt-1 text-xs">
            Solve 10 randomized Christmas riddles, logic puzzles, and patterns with limited Hint
            Crystals and instant explanations!
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="font-bold text-[#34D399]">5. Santa&apos;s Workshop + Secret Finale</div>
        <p className="mt-1 text-xs">
          Match each child&apos;s Toy Base, Paint Color, and Magic Charm before their wish ticket
          expires. Once all 5 fragments glow on the Star Altar, defeat Boreal&apos;s Frost Vortex
          to restore Christmas!
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[#8BE9FD]/30 bg-[#8BE9FD]/10 p-3 text-xs text-[#8BE9FD]">
        <Compass className="h-4 w-4 shrink-0" />
        <span>
          <strong>Pro Tip:</strong> Tap Santa, talk to all 3 Elves, and inspect the North Pole
          village scene for 3 hidden Easter eggs &amp; bonus Sleigh Trails!
        </span>
      </div>
    </div>
  </ModalShell>
);

export const ProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { save, heroTitle, heroLevel, totalScore, starsCollected, updateProfile, resetProgress } =
    useGameState();
  const [name, setName] = useState(save.profile.name);
  const [avatarId, setAvatarId] = useState<PlayerProfile['avatarId']>(save.profile.avatarId);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(save.profile.difficulty);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: name.trim() || 'Star Seeker', avatarId, difficulty, registered: true });
    onClose();
  };

  return (
    <ModalShell
      onClose={onClose}
      title="Hero Profile & Settings"
      icon={<User className="h-5 w-5 text-[#8BE9FD]" />}
    >
      <form onSubmit={handleSave} className="space-y-5">
        <div className="rounded-2xl border border-[#FFD166]/30 bg-[#10143D]/80 p-4 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-white/60">
                Level {heroLevel} Title
              </div>
              <div className="font-display text-base font-bold text-[#FFD166]">{heroTitle}</div>
            </div>
            <div className="text-right">
              <div className="text-white/60">Total Star Dust</div>
              <div className="font-mono text-base font-extrabold text-[#8BE9FD]">
                {totalScore.toLocaleString()} ({starsCollected}/5 Fragments)
              </div>
            </div>
          </div>
          <div className="mt-2 text-xs text-[#8BE9FD]">
            Active Sleigh Trail:{' '}
            <span className="font-bold uppercase text-[#FF75B5]">
              {save.profile.sleighTrailSkin.replace('-', ' ')}
            </span>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#8BE9FD]">
            Hero Name
          </label>
          <input
            type="text"
            maxLength={22}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl border border-white/20 bg-[#0b0f2e] px-4 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#8BE9FD]"
            placeholder="Enter your North Pole hero name"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#8BE9FD]">
            Choose Hero Avatar
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {AVATAR_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setAvatarId(opt.id)}
                className={`flex flex-col items-center rounded-2xl border p-3 text-center transition cursor-pointer ${
                  avatarId === opt.id
                    ? 'border-[#FFD166] bg-[#FFD166]/15 shadow-lg'
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className={`rounded-xl bg-gradient-to-br ${opt.frameClass} p-1.5`}>
                  <AvatarArt avatarId={opt.id} className="h-10 w-10" />
                </div>
                <span className="mt-1.5 text-xs font-bold text-white">{opt.label}</span>
                <span className="text-[10px] text-[#8BE9FD]">{opt.perk}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#8BE9FD]">
            Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((lvl) => (
              <button
                type="button"
                key={lvl}
                onClick={() => setDifficulty(lvl)}
                className={`rounded-xl border py-2 text-xs font-extrabold transition cursor-pointer ${
                  difficulty === lvl
                    ? 'border-[#FFD166] bg-[#5425A8]/60 text-[#FFD166]'
                    : 'border-white/15 bg-white/5 text-white/75'
                }`}
              >
                {DIFFICULTY_CONFIG[lvl].label} ({DIFFICULTY_CONFIG[lvl].scoreMult}x)
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/15 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Save Data
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                resetProgress();
                onClose();
              }}
              className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
            >
              Confirm Reset All Progress?
            </button>
          )}

          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8BE9FD] to-[#FF75B5] px-5 py-2.5 text-sm font-extrabold text-[#10143D] shadow-lg transition hover:brightness-110 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const LeaderboardModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { leaderboard } = useGameState();

  return (
    <ModalShell
      onClose={onClose}
      title="North Pole Hero Leaderboard"
      icon={<Trophy className="h-5 w-5 text-[#FFD166]" />}
    >
      <p className="mb-4 text-xs text-[#8BE9FD]">
        Earn high scores across all 5 missions, unlock badges, and discover secret Easter eggs to
        claim #1!
      </p>
      <div className="space-y-2.5">
        {leaderboard.map((entry, idx) => {
          const medal = idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `#${idx + 1}`;
          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                entry.isPlayer
                  ? 'border-[#FFD166] bg-gradient-to-r from-[#FFD166]/20 via-[#FF75B5]/15 to-transparent shadow-lg'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-8 text-center text-sm font-black text-[#FFD166]">{medal}</span>
                <AvatarArt avatarId={entry.avatarId} className="h-9 w-9" />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    {entry.name}
                    {entry.isPlayer && (
                      <span className="rounded-full bg-[#FFD166] px-2 py-0.5 text-[10px] font-black text-[#10143D]">
                        YOU
                      </span>
                    )}
                    {entry.christmasRestored && (
                      <ChristmasStarArt className="h-4 w-4" glowing={false} />
                    )}
                  </div>
                  <div className="text-[11px] text-[#8BE9FD]">
                    {entry.title} · {entry.starsCollected}/5 Fragments
                  </div>
                </div>
              </div>
              <div className="font-mono text-sm font-extrabold text-[#8BE9FD] sm:text-base">
                {entry.totalScore.toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

export const BadgesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { save } = useGameState();

  return (
    <ModalShell
      onClose={onClose}
      title="Christmas Badges & Hidden Secrets"
      icon={<Award className="h-5 w-5 text-[#FF75B5]" />}
    >
      <div className="space-y-6">
        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FFD166]">
            <Sparkles className="h-3.5 w-3.5" />
            Collectible Badges ({save.unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = save.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3 ${
                    unlocked
                      ? 'border-[#FFD166]/55 bg-[#FFD166]/10'
                      : 'border-white/10 bg-white/5 opacity-70'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10143D]">
                    {unlocked ? (
                      <BadgeGlyph iconKey={ach.iconKey} className="h-7 w-7" />
                    ) : (
                      <Lock className="h-4 w-4 text-white/40" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      {unlocked || !ach.secret ? ach.title : 'Secret Badge'}
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[#FFD166]">
                        +{ach.points}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#d6e4ff]">
                      {unlocked || !ach.secret
                        ? ach.description
                        : 'Explore the North Pole village to uncover this secret!'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#8BE9FD]">
            Hidden North Pole Easter Eggs ({save.foundEasterEggs.length}/{EASTER_EGGS.length})
          </h3>
          <div className="space-y-2">
            {EASTER_EGGS.map((egg) => {
              const found = save.foundEasterEggs.includes(egg.id);
              return (
                <div
                  key={egg.id}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs ${
                    found ? 'border-[#FF75B5]/50 bg-[#FF75B5]/10' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">
                      {found ? `Found: ${egg.title}` : `Mysterious Clue`}
                    </div>
                    <div className="text-[11px] text-[#8BE9FD]">
                      {found ? egg.rewardText : egg.clue}
                    </div>
                  </div>
                  {!found && <Lock className="h-4 w-4 shrink-0 text-white/40" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export const ToastOverlay: React.FC = () => {
  const { toasts, dismissToast } = useGameState();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-xs flex-col gap-2 sm:max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            onClick={() => dismissToast(t.id)}
            className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded-2xl border border-[#FFD166]/60 bg-[#10143D]/95 px-4 py-3 shadow-2xl backdrop-blur-md"
          >
            <BadgeGlyph iconKey={t.iconKey} className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#FFD166]">{t.title}</div>
              <div className="text-[11px] text-white/90">{t.subtitle}</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
