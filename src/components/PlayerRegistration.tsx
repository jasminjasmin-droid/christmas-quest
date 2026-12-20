import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, Sparkles, Swords } from 'lucide-react';
import { AVATAR_OPTIONS, DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { DifficultyLevel, PlayerProfile } from '../types/game';
import { AvatarArt } from './ChristmasArt';
import { soundEngine } from '../audio/soundEngine';

interface PlayerRegistrationProps {
  onBack: () => void;
  onComplete: () => void;
}

export const PlayerRegistration: React.FC<PlayerRegistrationProps> = ({ onBack, onComplete }) => {
  const { save, updateProfile } = useGameState();
  const [name, setName] = useState(save.profile.registered ? save.profile.name : '');
  const [avatarId, setAvatarId] = useState<PlayerProfile['avatarId']>(save.profile.avatarId);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(save.profile.difficulty);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter your Hero Name so Santa knows who is saving Christmas!');
      return;
    }
    soundEngine.initOnGesture();
    soundEngine.playUnlock();
    updateProfile({
      name: cleanName,
      avatarId,
      difficulty,
      registered: true,
    });
    onComplete();
  };

  return (
    <div className="relative z-20 flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full max-w-2xl rounded-[2rem] border border-white/20 p-6 shadow-2xl sm:p-9"
      >
        <button
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#8BE9FD] hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Landing Page
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD166] to-[#FF75B5] text-[#10143D] shadow-lg">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#FFD166]">
              North Pole Hero Registration
            </div>
            <h2 className="font-story text-2xl font-black text-white sm:text-3xl">
              Create Your Christmas Hero
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Player Name */}
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#8BE9FD]">
              1. Enter Hero Name
            </label>
            <input
              type="text"
              maxLength={22}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Captain Starlight"
              className="w-full rounded-2xl border border-white/20 bg-[#10143D]/90 px-4 py-3.5 text-base font-bold text-white placeholder-white/35 outline-none transition focus:border-[#FFD166]"
            />
            {error && <p className="mt-1.5 text-xs font-bold text-[#FF75B5]">{error}</p>}
          </div>

          {/* Choose Avatar */}
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#8BE9FD]">
              2. Choose Your North Pole Avatar
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = avatarId === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setAvatarId(opt.id);
                    }}
                    className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition cursor-pointer ${
                      selected
                        ? 'border-[#FFD166] bg-[#FFD166]/15 shadow-[0_0_20px_rgba(255,209,102,0.3)] scale-[1.03]'
                        : 'border-white/15 bg-[#10143D]/60 hover:border-white/40'
                    }`}
                  >
                    <div className={`rounded-2xl bg-gradient-to-br ${opt.frameClass} p-2 shadow-md`}>
                      <AvatarArt avatarId={opt.id} className="h-12 w-12" />
                    </div>
                    <span className="mt-2 text-xs font-extrabold text-white">{opt.label}</span>
                    <span className="mt-0.5 text-[10px] font-semibold text-[#8BE9FD]">{opt.perk}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Select Difficulty */}
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#8BE9FD]">
              3. Select Adventure Difficulty
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((lvl) => {
                const cfg = DIFFICULTY_CONFIG[lvl];
                const selected = difficulty === lvl;
                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => {
                      soundEngine.playClick();
                      setDifficulty(lvl);
                    }}
                    className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#FFD166] bg-[#5425A8]/45 shadow-lg'
                        : 'border-white/15 bg-[#10143D]/60 hover:border-white/35'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold text-white">{cfg.label}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${cfg.badge}`}>
                        {cfg.scoreMult}x Pts
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-white/80">{cfg.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E63946] via-[#FF75B5] to-[#FFD166] px-6 py-4 text-base font-black text-white shadow-xl transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
          >
            <Swords className="h-5 w-5" />
            <Sparkles className="h-5 w-5" />
            Begin Your Christmas Quest!
          </button>
        </form>
      </motion.div>
    </div>
  );
};
