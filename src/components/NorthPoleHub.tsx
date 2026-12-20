import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, HelpCircle, Lock, Play, Sparkles, Star, Trophy, Unlock } from 'lucide-react';
import { ACHIEVEMENTS, DIFFICULTY_CONFIG, MISSIONS } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { MissionId } from '../types/game';
import { StarPedestal } from './StarPedestal';
import { AvatarArt, ElfArt, SantaMascotArt, SymbolArt } from './ChristmasArt';
import { BadgeGlyph } from './Modals';
import { soundEngine } from '../audio/soundEngine';

interface NorthPoleHubProps {
  onSelectMission: (id: MissionId) => void;
  onEditProfile: () => void;
  onOpenGuide: () => void;
}

const SANTA_QUOTES = [
  'Ho Ho Ho! Every Star fragment you recover brings warmth back to our Workshop!',
  'Word from Tinsel is that a Frost Sprite named Boreal froze our Christmas Star...',
  'Tap all three elves around the village — Pip, Tinsel, and Jingle each have tips!',
  'Have you spotted my midnight plate of cookies near the workshop porch?',
  'When all 5 fragments glow on the Star Altar, the secret Aurora Sanctum opens!',
];

const ELVES = [
  {
    name: 'Pip',
    hatColor: '#FF75B5',
    posClass: 'left-[8%] bottom-6 sm:left-[12%]',
    line: 'Pip: "Keep your sleigh steady in Gift Rush — golden gifts boost your score fast!"',
  },
  {
    name: 'Tinsel',
    hatColor: '#8BE9FD',
    posClass: 'left-[32%] bottom-4 sm:left-[34%]',
    line: 'Tinsel: "Boreal sealed the Code Vault with 10 randomized riddles and logic patterns!"',
  },
  {
    name: 'Jingle',
    hatColor: '#FFD166',
    posClass: 'right-[12%] bottom-6 sm:right-[16%]',
    line: 'Jingle: "Double-check each child’s paint and magic charm before wrapping in the Workshop!"',
  },
];

export const NorthPoleHub: React.FC<NorthPoleHubProps> = ({
  onSelectMission,
  onEditProfile,
  onOpenGuide,
}) => {
  const {
    save,
    starsCollected,
    allFiveShardsCollected,
    totalScore,
    heroTitle,
    heroLevel,
    isMissionUnlocked,
    toggleUnlockAllMode,
    discoverEasterEgg,
    registerSantaTap,
    registerElfClick,
  } = useGameState();

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [speech, setSpeech] = useState<string>(
    save.christmasRestored
      ? 'Santa: "Ho Ho Ho! You restored the Christmas Star! The whole North Pole shines because of you!"'
      : `Santa: "Welcome, ${save.profile.name}! Complete all 5 missions to recover the missing Christmas Star!"`
  );
  const [signClicks, setSignClicks] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 5, ry: nx * 7 });
  };

  const handleSantaClick = () => {
    soundEngine.initOnGesture();
    registerSantaTap();
    const quote = SANTA_QUOTES[save.santaInteractions % SANTA_QUOTES.length];
    setSpeech(`Santa: "${quote}"`);
  };

  const handleElfClick = (elf: (typeof ELVES)[number]) => {
    soundEngine.initOnGesture();
    registerElfClick(elf.name);
    setSpeech(elf.line);
  };

  const handleSignpostClick = () => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    const next = signClicks + 1;
    setSignClicks(next);
    if (next >= 5) {
      discoverEasterEgg('signpost-jingle');
      setSpeech('The Enchanted North Pole Bell rings! +200 Star Dust discovered!');
    } else {
      setSpeech(`North Pole Candy-Cane Signpost chimes softly... (${next}/5 taps)`);
    }
  };

  const handleCookieClick = () => {
    soundEngine.initOnGesture();
    discoverEasterEgg('cookie-plate');
    setSpeech('You discovered Santa’s secret midnight cookies! Golden Cocoa Sleigh Trail unlocked!');
  };

  const handleShootingStarClick = () => {
    soundEngine.initOnGesture();
    discoverEasterEgg('shooting-star');
    setSpeech('You wished upon the Aurora Comet! Aurora Prism Sleigh Trail unlocked!');
  };

  const progressPct = Math.round(((starsCollected + (save.christmasRestored ? 1 : 0)) / 6) * 100);
  const diffInfo = DIFFICULTY_CONFIG[save.profile.difficulty];

  return (
    <div className="relative z-20 mx-auto max-w-7xl px-3 pb-16 pt-4 sm:px-6 sm:pt-6">
      {/* YOUR CHRISTMAS ADVENTURE - Dashboard Summary Header */}
      <section className="glass-panel mb-6 rounded-3xl border border-white/15 p-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              onClick={onEditProfile}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#FFD166]/60 bg-gradient-to-br from-[#5425A8] to-[#10143D] p-1.5 shadow-lg transition hover:scale-105 cursor-pointer"
              title="Edit Hero Profile"
            >
              <AvatarArt avatarId={save.profile.avatarId} className="h-full w-full" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#8BE9FD]">
                  YOUR CHRISTMAS ADVENTURE
                </span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${diffInfo.badge}`}>
                  {diffInfo.label} Mode ({diffInfo.scoreMult}x)
                </span>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenGuide();
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#8BE9FD]/45 bg-[#8BE9FD]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#8BE9FD] transition hover:bg-[#8BE9FD]/25 cursor-pointer"
                >
                  <HelpCircle className="h-3 w-3" />
                  Guide &amp; Icons
                </button>
              </div>
              <h1 className="font-story mt-0.5 text-xl font-black text-white sm:text-2xl">
                {save.profile.name}{' '}
                <span className="text-sm font-bold text-[#FFD166]">· Level {heroLevel} {heroTitle}</span>
              </h1>
              {/* Adventure Progress Bar */}
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2.5 w-44 overflow-hidden rounded-full bg-[#10143D] sm:w-64">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8BE9FD] via-[#FF75B5] to-[#FFD166] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#FFD166]">{progressPct}% Restored</span>
              </div>
            </div>
          </div>

          {/* Key Stats Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#10143D]/75 px-3.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">Total Score</div>
              <div className="font-mono text-base font-black text-[#8BE9FD]">
                {totalScore.toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#10143D]/75 px-3.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">Missions</div>
              <div className="font-display text-base font-black text-white">{starsCollected}/5</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#10143D]/75 px-3.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">Fragments</div>
              <div className="font-display text-base font-black text-[#FFD166]">{starsCollected}/5</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#10143D]/75 px-3.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">Badges</div>
              <div className="font-display text-base font-black text-[#FF75B5]">
                {save.unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </div>
            </div>
          </div>
        </div>

        {/* Unlocked Badge Strip */}
        {save.unlockedAchievements.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">
              Earned Badges:
            </span>
            {save.unlockedAchievements.map((id) => {
              const ach = ACHIEVEMENTS.find((a) => a.id === id);
              if (!ach) return null;
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/10 px-2.5 py-1 text-[11px] font-bold text-[#FFD166]"
                >
                  <BadgeGlyph iconKey={ach.iconKey} className="h-4 w-4" />
                  {ach.title}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive 3D-Inspired North Pole Village Diorama + Star Altar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className="perspective-1000 lg:col-span-8"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <motion.div
            animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="relative min-h-[410px] overflow-hidden rounded-3xl border border-white/20 bg-[#10143D] p-5 shadow-2xl sm:min-h-[440px] sm:p-7"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Village Illustration Backdrop */}
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
              style={{ backgroundImage: "url('/north-pole-village.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10143D]/85 via-[#10143D]/35 to-[#10143D]/90" />

            {/* Easter Egg 1: Clickable Wishing Comet */}
            <button
              onClick={handleShootingStarClick}
              title="Make a wish on the Aurora Comet!"
              className={`group absolute right-6 top-6 z-20 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur transition cursor-pointer ${
                save.foundEasterEggs.includes('shooting-star')
                  ? 'border-[#FFD166] bg-[#FFD166]/20 text-[#FFD166]'
                  : 'border-[#8BE9FD]/40 bg-[#10143D]/70 text-[#8BE9FD] hover:scale-105'
              }`}
            >
              <Sparkles className="h-4 w-4 text-[#FFD166]" />
              <span>Aurora Comet</span>
            </button>

            <div className="relative z-20 max-w-xl" style={{ transform: 'translateZ(24px)' }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD166]/45 bg-[#5425A8]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FFD166] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Interactive North Pole Village
              </div>
              <h2 className="font-story mt-2.5 text-2xl font-black text-white sm:text-3xl">
                Explore &amp; Meet the <span className="text-[#FFD166] gold-glow">Village</span>
              </h2>
            </div>

            {/* Speech Bubble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={speech}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="relative z-30 mt-3 max-w-lg rounded-2xl border border-[#8BE9FD]/45 bg-[#10143D]/90 px-4 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur sm:text-sm"
              >
                {speech}
              </motion.div>
            </AnimatePresence>

            {/* Frozen Lake Reflection Label + Easter Egg Cookies */}
            <button
              onClick={handleCookieClick}
              title="Wait... are those Santa's midnight cookies?"
              className="absolute bottom-14 left-5 z-30 flex items-center gap-1.5 rounded-full border border-[#FFD166]/50 bg-[#10143D]/85 px-2.5 py-1 text-[11px] font-bold text-[#FFD166] shadow-lg transition hover:scale-110 cursor-pointer"
            >
              <SymbolArt symbol="gift" className="h-4 w-4" />
              <span>Cookies</span>
            </button>

            {/* Easter Egg: North Pole Candy-Cane Signpost */}
            <button
              onClick={handleSignpostClick}
              title="North Pole Signpost (Tap 5 times!)"
              className="group absolute bottom-14 right-5 z-20 flex flex-col items-center transition hover:scale-105 active:scale-95 cursor-pointer sm:right-10"
            >
              <div className="rounded-lg border-2 border-[#FFD166] bg-[#E63946] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg">
                North Pole
              </div>
              <div className="h-12 w-2.5 rounded-b bg-[repeating-linear-gradient(45deg,#fff,#fff_5px,#E63946_5px,#E63946_10px)] shadow" />
            </button>

            {/* Interactive SVG Santa Mascot */}
            <motion.button
              onClick={handleSantaClick}
              whileHover={{ scale: 1.08, y: -4 }}
              whileTap={{ scale: 0.94 }}
              className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center cursor-pointer"
              title="Click Santa for Cheer & Story Tips!"
            >
              <div className="rounded-full border-2 border-[#FFD166]/80 bg-[#10143D]/80 p-1.5 shadow-[0_0_24px_rgba(255,209,102,0.5)] animate-float-slow">
                <SantaMascotArt className="h-16 w-16" />
              </div>
              <span className="mt-1 rounded-full bg-[#10143D]/90 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FFD166] shadow">
                Tap Santa
              </span>
            </motion.button>

            {/* 3 Animated SVG Elves */}
            {ELVES.map((elf, idx) => {
              const met = save.elvesClicked.includes(elf.name);
              return (
                <motion.button
                  key={elf.name}
                  onClick={() => handleElfClick(elf)}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.15 }}
                  className={`absolute ${elf.posClass} z-30 flex flex-col items-center cursor-pointer`}
                  title={`Talk to ${elf.name}`}
                >
                  <div
                    className={`rounded-full border-2 bg-[#10143D]/85 p-1 shadow-lg ${
                      met ? 'border-[#FFD166]' : 'border-white/60'
                    }`}
                  >
                    <ElfArt className="h-10 w-10" hatColor={elf.hatColor} />
                  </div>
                  <span
                    className="mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#10143D] shadow"
                    style={{ backgroundColor: elf.hatColor }}
                  >
                    {elf.name}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Right: Christmas Star Altar & Secret Final Level Gate */}
        <div className="lg:col-span-4">
          <StarPedestal
            missions={save.missions}
            starsCollected={starsCollected}
            allFiveCollected={allFiveShardsCollected}
            christmasRestored={save.christmasRestored}
            onLaunchFinale={() => {
              soundEngine.initOnGesture();
              soundEngine.playClick();
              onSelectMission('final-restoration');
            }}
          />
        </div>
      </div>

      {/* Five Mission Cards */}
      <section className="mt-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Five Missions to Save Christmas
            </h2>
            <p className="text-xs text-[#8BE9FD] sm:text-sm">
              Complete each mission in sequence to unlock the next challenge and collect all 5 Star fragments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleUnlockAllMode}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                save.unlockAllMode
                  ? 'border-[#8BE9FD] bg-[#8BE9FD]/20 text-[#8BE9FD]'
                  : 'border-white/15 bg-white/5 text-white/75 hover:border-white/35'
              }`}
              title="Toggle Free Play to access all 5 missions immediately"
            >
              {save.unlockAllMode ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              <span>{save.unlockAllMode ? 'Free Play: All Unlocked' : 'Sequential Quest Mode'}</span>
            </button>

            <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-[#FFD166]">
              <Trophy className="h-3.5 w-3.5" />
              <span>{starsCollected} of 5 Fragments</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MISSIONS.map((mission, idx) => {
            const prog = save.missions[mission.id];
            const unlocked = isMissionUnlocked(mission.id);

            return (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                whileHover={unlocked ? { y: -4 } : undefined}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-5 transition shadow-xl ${
                  !unlocked
                    ? 'border-white/10 bg-[#10143D]/70 opacity-75'
                    : prog?.completed
                    ? 'border-[#FFD166]/55 bg-gradient-to-br from-[#231659]/95 via-[#141c4a]/95 to-[#10143D]/95'
                    : 'border-white/15 bg-gradient-to-br from-[#192056]/90 to-[#10143D]/95 hover:border-[#8BE9FD]/55'
                }`}
              >
                <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${mission.accentGradient}`} />

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-[#8BE9FD]">
                      Mission {mission.number} · {mission.subtitle}
                    </span>

                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-white/60">
                        <Lock className="h-3 w-3" />
                        Locked
                      </span>
                    ) : prog?.completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166]/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#FFD166]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#8BE9FD]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#8BE9FD]">
                        <Unlock className="h-3 w-3" />
                        Unlocked
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-3 text-lg font-bold text-white sm:text-xl">
                    {mission.title}
                  </h3>
                  <p className="mt-1 text-[11px] font-semibold text-[#FFD166]/90">
                    {mission.difficulty} · Host: {mission.npcHost}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#d7e5ff]">
                    {mission.storyBrief}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between rounded-xl border border-[#FFD166]/20 bg-[#10143D]/70 px-3 py-1.5 text-[11px]">
                    <span className="text-white/60">Reward:</span>
                    <span className="flex items-center gap-1 font-bold text-[#FFD166]">
                      <Star className="h-3 w-3 fill-current" />1 Fragment ({mission.shardName})
                    </span>
                  </div>

                  <div className="mb-3 flex items-center justify-between rounded-xl bg-[#090d28]/80 px-3 py-2 text-xs">
                    <div>
                      <span className="text-white/50">Best Score: </span>
                      <span className="font-mono font-bold text-[#8BE9FD]">
                        {(prog?.highScore || 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/50">Rank: </span>
                      <span className="font-extrabold text-[#FFD166]">
                        {prog?.bestRank || '-'}
                      </span>
                    </div>
                  </div>

                  {unlocked ? (
                    <button
                      onClick={() => {
                        soundEngine.initOnGesture();
                        soundEngine.playClick();
                        onSelectMission(mission.id);
                      }}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition active:scale-95 cursor-pointer ${
                        prog?.completed
                          ? 'border border-[#FFD166]/55 bg-[#FFD166]/15 text-[#FFD166] hover:bg-[#FFD166]/25'
                          : 'bg-gradient-to-r from-[#FF75B5] to-[#E63946] text-white shadow-lg shadow-[#E63946]/30 hover:brightness-110'
                      }`}
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {prog?.completed ? 'Replay Mission' : 'Play Mission'}
                    </button>
                  ) : (
                    <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-white/50">
                      <Lock className="h-3.5 w-3.5" />
                      Complete Mission {mission.number - 1} to Unlock
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
