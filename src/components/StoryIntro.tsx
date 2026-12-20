import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, SkipForward, Sparkles } from 'lucide-react';
import { ChristmasStarArt, ReindeerArt, SantaMascotArt } from './ChristmasArt';
import { soundEngine } from '../audio/soundEngine';

interface StoryIntroProps {
  onComplete: () => void;
}

const CHAPTERS = [
  {
    id: 1,
    badge: 'Chapter I · The Magic of Midnight',
    title: 'The Heart of the North Pole',
    text: 'For centuries, the glowing Christmas Star hovered above Santa’s Village—fueling the toy workshop, guiding the reindeer through winter skies, and keeping Christmas magic alive.',
    tone: 'from-[#10143D] via-[#5425A8]/60 to-[#10143D]',
    art: 'star',
  },
  {
    id: 2,
    badge: 'Chapter II · The Frost Shatter',
    title: 'The Star Has Vanished!',
    text: 'Tonight, a sudden aurora tempest shattered the Christmas Star into five lost fragments! Without its light, the workshop is freezing over and the reindeer can no longer fly.',
    tone: 'from-[#10143D] via-[#E63946]/35 to-[#10143D]',
    art: 'storm',
  },
  {
    id: 3,
    badge: 'Chapter III · Your Calling',
    title: 'One Christmas. Five Missions. One Hero.',
    text: 'Santa and the Elves need a courageous hero to explore the North Pole, conquer five festive missions, recover every Star fragment, and unlock the secret finale to save Christmas!',
    tone: 'from-[#10143D] via-[#5425A8]/70 to-[#10143D]',
    art: 'hero',
  },
];

export const StoryIntro: React.FC<StoryIntroProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step < CHAPTERS.length - 1) {
        setStep((s) => s + 1);
      }
    }, 5200);
    return () => clearTimeout(timer);
  }, [step]);

  const current = CHAPTERS[step];

  const handleNext = () => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    if (step < CHAPTERS.length - 1) {
      setStep((s) => s + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d28] p-4">
      <div
        className={`relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#FFD166]/40 bg-gradient-to-b ${current.tone} p-7 text-center shadow-[0_0_60px_rgba(84,37,168,0.65)] sm:p-10`}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8BE9FD]/40 bg-[#10143D]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#8BE9FD]">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" />
            AI Addictz Christmas GameFest 2026
          </span>
          <button
            onClick={() => {
              soundEngine.initOnGesture();
              soundEngine.playClick();
              onComplete();
            }}
            className="flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/85 transition hover:bg-white/20 cursor-pointer"
          >
            Skip Intro
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.45 }}
            className="my-8 flex flex-col items-center"
          >
            <div className="mb-6 flex h-32 items-center justify-center gap-5">
              {current.art === 'star' && (
                <motion.div
                  animate={{ rotate: [0, 6, -6, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 3.5, repeat: Infinity }}
                >
                  <ChristmasStarArt className="h-28 w-28 drop-shadow-[0_0_28px_rgba(255,209,102,0.85)]" />
                </motion.div>
              )}
              {current.art === 'storm' && (
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ x: [-6, 6, -6], rotate: [-12, 12, -12] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                  >
                    <ChristmasStarArt className="h-20 w-20 opacity-60" glowing={false} />
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <ReindeerArt className="h-20 w-20 opacity-80" />
                  </motion.div>
                </div>
              )}
              {current.art === 'hero' && (
                <div className="flex items-center gap-4">
                  <SantaMascotArt className="h-24 w-24 animate-float-slow" />
                  <ChristmasStarArt className="h-20 w-20 animate-star-pulse" />
                </div>
              )}
            </div>

            <div className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#FFD166]">
              {current.badge}
            </div>
            <h2 className="font-story mt-2 text-2xl font-black text-white sm:text-3xl">
              {current.title}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#E2ECFF] sm:text-base">
              {current.text}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Chapter Dots + Next Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setStep(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === step ? 'w-8 bg-[#FFD166]' : 'w-2.5 bg-white/25 hover:bg-white/45'
                }`}
                aria-label={`Story chapter ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD166] via-[#FF75B5] to-[#8BE9FD] px-6 py-3 text-sm font-black text-[#10143D] shadow-xl transition hover:scale-105 cursor-pointer"
          >
            {step < CHAPTERS.length - 1 ? 'Continue Story' : 'Enter the North Pole'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
