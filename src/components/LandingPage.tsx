import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Music, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ChristmasStarArt, SantaMascotArt, SymbolArt } from './ChristmasArt';
import { useGameState } from '../state/GameStateContext';
import { soundEngine } from '../audio/soundEngine';

interface LandingPageProps {
  onStartAdventure: () => void;
  onContinueDashboard: () => void;
  onOpenHowToPlay: () => void;
  onReplayStory: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartAdventure,
  onContinueDashboard,
  onOpenHowToPlay,
  onReplayStory,
}) => {
  const { save, toggleMusicMute, toggleSfxMute } = useGameState();

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden">
      {/* Full-Screen 3D-Inspired North Pole Village Background */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/north-pole-village.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10143D]/85 via-[#10143D]/45 to-[#10143D]/95" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#5425A8]/35 via-transparent to-[#FF75B5]/20" />

      {/* Top Bar: GameFest Branding + Audio Controls */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD166]/45 bg-[#10143D]/80 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-[#FFD166] backdrop-blur-md shadow-lg">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Addictz Christmas GameFest 2026</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReplayStory}
            className="rounded-xl border border-white/20 bg-[#10143D]/75 px-3 py-2 text-xs font-bold text-[#8BE9FD] backdrop-blur-md transition hover:border-[#8BE9FD] cursor-pointer"
          >
            Watch Story
          </button>

          <button
            onClick={toggleMusicMute}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold backdrop-blur-md transition cursor-pointer ${
              save.musicMuted
                ? 'border-white/20 bg-[#10143D]/75 text-white/50'
                : 'border-[#8BE9FD]/50 bg-[#8BE9FD]/15 text-[#8BE9FD]'
            }`}
          >
            <Music className="h-4 w-4" />
            <span className="hidden sm:inline">{save.musicMuted ? 'Music Off' : 'Music On'}</span>
          </button>

          <button
            onClick={toggleSfxMute}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold backdrop-blur-md transition cursor-pointer ${
              save.sfxMuted
                ? 'border-white/20 bg-[#10143D]/75 text-white/50'
                : 'border-[#FFD166]/50 bg-[#FFD166]/15 text-[#FFD166]'
            }`}
          >
            {save.sfxMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{save.sfxMuted ? 'SFX Off' : 'SFX On'}</span>
          </button>
        </div>
      </div>

      {/* Center Hero Card + Floating Gifts & Mascot */}
      <div className="relative z-20 mx-auto my-auto flex max-w-5xl flex-col items-center px-4 py-8 text-center">
        {/* Floating Animated Gifts & Glowing Stars */}
        <motion.div
          animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-2 top-8 hidden md:block"
        >
          <SymbolArt symbol="gift" className="h-20 w-20 drop-shadow-[0_12px_20px_rgba(255,117,181,0.45)]" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -12, 0], rotate: [6, -6, 6] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          className="pointer-events-none absolute -right-2 top-12 hidden md:block"
        >
          <ChristmasStarArt className="h-20 w-20 drop-shadow-[0_0_24px_rgba(255,209,102,0.85)]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass-panel rounded-[2rem] border border-white/20 px-6 py-8 shadow-[0_24px_80px_rgba(16,20,61,0.85)] sm:px-12 sm:py-10"
        >
          <div className="mx-auto mb-4 flex items-center justify-center gap-4">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SantaMascotArt className="h-20 w-20 drop-shadow-[0_10px_20px_rgba(230,57,70,0.5)] sm:h-24 sm:w-24" />
            </motion.div>
            <motion.div
              animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.07, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <ChristmasStarArt className="h-16 w-16 sm:h-20 sm:w-20" />
            </motion.div>
          </div>

          <div className="text-xs font-extrabold uppercase tracking-[0.28em] text-[#FF75B5]">
            One Christmas · Five Missions · One Legendary Hero
          </div>

          <h1 className="font-story mt-2 text-4xl font-black tracking-wide text-white sm:text-6xl">
            CHRISTMAS <span className="text-[#FFD166] gold-glow">QUEST</span>
          </h1>

          <p className="font-display mt-2 text-xl font-bold text-[#8BE9FD] sm:text-2xl">
            &ldquo;The North Pole Needs a Hero!&rdquo;
          </p>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            Santa&apos;s magical Christmas Star has vanished. Explore the North Pole, conquer exciting
            challenges, collect magical fragments and bring Christmas back to life!
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                soundEngine.initOnGesture();
                soundEngine.playStarFanfare();
                onStartAdventure();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E63946] via-[#FF75B5] to-[#FFD166] px-8 py-4 text-base font-black tracking-wide text-white shadow-[0_0_32px_rgba(255,117,181,0.55)] transition hover:brightness-110 sm:w-auto cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" />
              START YOUR ADVENTURE
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                soundEngine.initOnGesture();
                soundEngine.playClick();
                onOpenHowToPlay();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#8BE9FD]/50 bg-[#10143D]/80 px-6 py-4 text-sm font-extrabold tracking-wide text-[#8BE9FD] backdrop-blur-md transition hover:bg-[#8BE9FD]/15 sm:w-auto cursor-pointer"
            >
              <HelpCircle className="h-5 w-5" />
              HOW TO PLAY
            </motion.button>
          </div>

          {save.profile.registered && (
            <div className="mt-4">
              <button
                onClick={() => {
                  soundEngine.initOnGesture();
                  soundEngine.playClick();
                  onContinueDashboard();
                }}
                className="text-xs font-bold text-[#FFD166] underline-offset-4 hover:underline cursor-pointer"
              >
                Continue saved adventure as {save.profile.name} →
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom Village Showcase Strip */}
      <div className="relative z-20 mx-auto mb-5 flex flex-wrap items-center justify-center gap-3 px-4 text-xs text-white/80">
        <span className="rounded-full border border-white/15 bg-[#10143D]/75 px-3 py-1 backdrop-blur">
          5 Playable Mini-Games
        </span>
        <span className="rounded-full border border-white/15 bg-[#10143D]/75 px-3 py-1 backdrop-blur">
          5 Star Fragments + Secret Final Mission
        </span>
        <span className="rounded-full border border-white/15 bg-[#10143D]/75 px-3 py-1 backdrop-blur">
          Saved Progress &amp; Badges
        </span>
      </div>
    </div>
  );
};
