import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  HelpCircle,
  Home,
  Lock,
  Music,
  Sparkles,
  Star,
  Trophy,
  Unlock,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { ChristmasStarArt, SantaMascotArt } from './ChristmasArt';
import { soundEngine } from '../audio/soundEngine';

interface QuickGuideModalProps {
  onClose: () => void;
  isFirstVisit?: boolean;
}

const ICON_LEGEND = [
  {
    icon: <User className="h-5 w-5 text-[#8BE9FD]" />,
    bg: 'bg-[#8BE9FD]/15 border-[#8BE9FD]/40',
    name: 'Hero Profile & LV Badge',
    purpose: 'Edit your hero name, swap avatars, change Easy / Medium / Hard difficulty, or reset your save.',
  },
  {
    icon: <Star className="h-5 w-5 fill-[#FFD166] text-[#FFD166]" />,
    bg: 'bg-[#FFD166]/15 border-[#FFD166]/40',
    name: 'Star Fragments Counter (0/5)',
    purpose: 'Tracks how many Christmas Star pieces you earned. Collect all 5 to unlock the Secret Final Level!',
  },
  {
    icon: <Sparkles className="h-5 w-5 text-[#8BE9FD]" />,
    bg: 'bg-[#8BE9FD]/15 border-[#8BE9FD]/40',
    name: 'Star Dust Score',
    purpose: 'Your total points earned across mini-games, unlocked badges, and hidden village secrets.',
  },
  {
    icon: <Award className="h-5 w-5 text-[#FF75B5]" />,
    bg: 'bg-[#FF75B5]/15 border-[#FF75B5]/40',
    name: 'Badges & Secrets Ribbon',
    purpose: 'Opens your Achievement Badges collection and shows clues for hidden North Pole Easter eggs.',
  },
  {
    icon: <Trophy className="h-5 w-5 text-[#FFD166]" />,
    bg: 'bg-[#FFD166]/15 border-[#FFD166]/40',
    name: 'Leaderboard Trophy (Ranks)',
    purpose: 'Compare your Star Dust total and quest progress against Santa’s top North Pole heroes.',
  },
  {
    icon: (
      <div className="flex items-center gap-0.5">
        <Music className="h-4 w-4 text-[#8BE9FD]" />
        <Volume2 className="h-4 w-4 text-[#FFD166]" />
      </div>
    ),
    bg: 'bg-[#8BE9FD]/15 border-[#8BE9FD]/40',
    name: 'Music & Sound Effect Toggles',
    purpose: 'Turn festive background music or game sound effects on and off anytime.',
  },
  {
    icon: <Lock className="h-5 w-5 text-white/80" />,
    bg: 'bg-white/10 border-white/25',
    name: 'Lock / Unlock Mode Toggle',
    purpose: 'Missions unlock one by one as you beat them, OR click this button for Free Play to unlock all 5!',
  },
  {
    icon: <Home className="h-5 w-5 text-[#8BE9FD]" />,
    bg: 'bg-[#8BE9FD]/15 border-[#8BE9FD]/40',
    name: 'Adventure Dashboard / ? Help',
    purpose: 'Jump back from any mini-game to the village hub, or click (?) anytime to re-open this guide.',
  },
];

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({
  onClose,
  isFirstVisit = false,
}) => {
  const [step, setStep] = useState(0);

  const tabs = [
    { label: '1. How Quest Works' },
    { label: '2. What Icons Do' },
    { label: '3. Controls & Secrets' },
  ];

  const handleClose = () => {
    soundEngine.playClick();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md"
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#FFD166]/45 bg-gradient-to-b from-[#231559] to-[#10143D] p-5 shadow-[0_0_50px_rgba(84,37,168,0.7)] sm:p-7"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD166] to-[#FF75B5] p-1.5 shadow-lg">
              <ChristmasStarArt className="h-full w-full" glowing={false} />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FFD166]">
                {isFirstVisit ? 'Welcome to the North Pole!' : 'Quick Player Guide'}
              </div>
              <h2 className="font-display text-lg font-bold text-white sm:text-2xl">
                How to Play &amp; Icon Guide
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white/75 transition hover:bg-white/15 hover:text-white cursor-pointer"
            aria-label="Close guide"
          >
            <span className="hidden sm:inline">Close</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {tabs.map((t, idx) => (
            <button
              key={t.label}
              onClick={() => {
                soundEngine.playClick();
                setStep(idx);
              }}
              className={`rounded-2xl border px-2.5 py-2 text-xs font-extrabold transition cursor-pointer sm:text-sm ${
                step === idx
                  ? 'border-[#FFD166] bg-[#FFD166]/20 text-[#FFD166] shadow'
                  : 'border-white/10 bg-white/5 text-white/70 hover:border-white/30'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4 text-xs leading-relaxed text-[#E2ECFF] sm:text-sm"
              >
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#8BE9FD]/30 bg-[#10143D]/75 p-4 sm:flex-row">
                  <SantaMascotArt className="h-20 w-20 shrink-0" />
                  <div>
                    <div className="font-display text-base font-bold text-[#FFD166]">
                      Your Goal: Recover the 5 Missing Star Fragments
                    </div>
                    <p className="mt-1">
                      Santa&apos;s Christmas Star shattered into 5 pieces. Each mini-game mission
                      awards <strong>1 Star Fragment</strong> when you win. Once all 5 fragments glow
                      on the <strong>Christmas Star Altar</strong> (right side of your dashboard),
                      the <strong>Secret Final Boss Level</strong> unlocks so you can restore
                      Christmas!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-[#8BE9FD]">
                      <Unlock className="h-4 w-4" />
                      1. Pick a Mission
                    </div>
                    <p className="mt-1 text-xs text-white/85">
                      Start with Mission 1 (<strong>Santa&apos;s Gift Rush</strong>). Completing each
                      mission unlocks the next—or toggle <strong>Free Play</strong> to jump into any
                      of the 5 games anytime!
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-[#FFD166]">
                      <Star className="h-4 w-4 fill-current" />
                      2. Earn Ranks &amp; Dust
                    </div>
                    <p className="mt-1 text-xs text-white/85">
                      Higher scores earn <strong>S / A / B</strong> ranks and Star Dust points.
                      Medium (1.25x) and Hard (1.5x) modes award extra score bonuses!
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-[#FF75B5]">
                      <CheckCircle2 className="h-4 w-4" />
                      3. Auto-Saved Progress
                    </div>
                    <p className="mt-1 text-xs text-white/85">
                      Everything—your hero name, scores, badges, and fragments—saves automatically in
                      your browser. No account needed.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-3"
              >
                <p className="text-xs text-[#8BE9FD] sm:text-sm">
                  Here is what every icon in the top bar and dashboard is used for:
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ICON_LEGEND.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#10143D]/75 p-3"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.bg}`}
                      >
                        {item.icon}
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-white">{item.name}</div>
                        <p className="mt-0.5 text-[11px] leading-snug text-white/80">
                          {item.purpose}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-3 text-xs leading-relaxed text-[#E2ECFF] sm:text-sm"
              >
                <div className="rounded-2xl border border-[#FF75B5]/40 bg-[#FF75B5]/10 p-3.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#FF75B5]">
                    <Compass className="h-4 w-4" />
                    Interactive North Pole Village Secrets
                  </div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                    <li>
                      <strong>Tap Santa &amp; all 3 Elves (Pip, Tinsel, Jingle)</strong> in the
                      village scene for helpful hints and a secret friendship badge!
                    </li>
                    <li>
                      <strong>Find 3 Hidden Easter Eggs</strong>: click the{' '}
                      <strong>Aurora Comet</strong> in the sky, Santa&apos;s{' '}
                      <strong>Cookies</strong> by the porch, and tap the red{' '}
                      <strong>North Pole Signpost 5 times</strong> to unlock bonus Star Dust &amp;
                      special sleigh trail effects.
                    </li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="font-bold text-[#FF75B5]">1. Santa&apos;s Gift Rush</div>
                    <p className="mt-0.5 text-[11px]">
                      Move sleigh with Arrow Keys, A/D, mouse/finger drag, or mobile buttons.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="font-bold text-[#8BE9FD]">2. Elf Memory Match</div>
                    <p className="mt-0.5 text-[11px]">
                      Click cards to match pairs. Use <strong>Elf Peek</strong> to reveal all cards
                      briefly!
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="font-bold text-[#FFD166]">3. Rudolph&apos;s Snowy Run</div>
                    <p className="mt-0.5 text-[11px]">
                      Press Space / Up / Tap to Jump (press twice to Double Jump!) &amp; Down to Duck.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="font-bold text-[#C084FC]">4. Code &amp; 5. Workshop</div>
                    <p className="mt-0.5 text-[11px]">
                      Solve 10 randomized puzzles with hints, then assemble matching toys on the
                      workbench!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setStep((s) => s - 1);
                }}
                className="flex items-center gap-1 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            ) : (
              <span className="flex items-center gap-1.5 text-[11px] text-white/60">
                <HelpCircle className="h-3.5 w-3.5 text-[#8BE9FD]" />
                Tip: Click the <strong>?</strong> icon anytime to view this again.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 2 ? (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setStep((s) => s + 1);
                }}
                className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8BE9FD] to-[#FF75B5] px-5 py-2.5 text-xs font-black text-[#10143D] shadow-lg transition hover:brightness-110 cursor-pointer"
              >
                Next: {step === 0 ? 'Icon Guide' : 'Controls & Secrets'}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FFD166] via-[#FF75B5] to-[#8BE9FD] px-6 py-2.5 text-xs font-black text-[#10143D] shadow-lg transition hover:brightness-110 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Got It — Let&apos;s Play!
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
