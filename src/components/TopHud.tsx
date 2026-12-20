import React from 'react';
import { Award, HelpCircle, Home, Music, Sparkles, Trophy, User, Volume2, VolumeX } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { AvatarArt, ChristmasStarArt } from './ChristmasArt';

interface TopHudProps {
  onGoHome: () => void;
  onGoLanding: () => void;
  onOpenProfile: () => void;
  onOpenLeaderboard: () => void;
  onOpenBadges: () => void;
  onOpenHowToPlay: () => void;
  inMission: boolean;
}

export const TopHud: React.FC<TopHudProps> = ({
  onGoHome,
  onGoLanding,
  onOpenProfile,
  onOpenLeaderboard,
  onOpenBadges,
  onOpenHowToPlay,
  inMission,
}) => {
  const {
    save,
    starsCollected,
    totalScore,
    heroTitle,
    heroLevel,
    toggleMusicMute,
    toggleSfxMute,
  } = useGameState();

  const avatar = AVATAR_OPTIONS.find((a) => a.id === save.profile.avatarId) || AVATAR_OPTIONS[0];

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-[#10143D]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Left: Brand / Back to Dashboard + Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {inMission ? (
            <button
              onClick={onGoHome}
              className="flex items-center gap-1.5 rounded-xl border border-[#8BE9FD]/45 bg-[#192258]/90 px-3 py-1.5 text-xs font-bold text-[#8BE9FD] transition hover:border-[#8BE9FD] hover:bg-[#243076] active:scale-95 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Adventure Dashboard</span>
              <span className="sm:hidden">Hub</span>
            </button>
          ) : (
            <button
              onClick={onGoLanding}
              className="flex items-center gap-2 text-left transition hover:opacity-90 cursor-pointer"
              title="Back to Title Screen"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD166] via-[#FF75B5] to-[#5425A8] p-1 shadow-lg shadow-[#FF75B5]/30">
                <ChristmasStarArt className="h-full w-full" glowing={false} />
              </div>
              <div className="leading-tight">
                <div className="font-display text-sm font-bold tracking-wide text-white sm:text-base">
                  CHRISTMAS <span className="text-[#FFD166]">QUEST</span>
                </div>
                <div className="hidden text-[10px] font-semibold uppercase tracking-widest text-[#8BE9FD] sm:block">
                  GameFest 2026
                </div>
              </div>
            </button>
          )}

          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 text-left transition hover:border-[#FFD166]/60 hover:bg-white/10 cursor-pointer"
            title="Edit Hero Profile & Difficulty"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${avatar.frameClass} p-0.5 shadow`}
            >
              <AvatarArt avatarId={save.profile.avatarId} className="h-full w-full" />
            </span>
            <div className="hidden leading-tight md:block">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                {save.profile.name}
                <span className="rounded bg-[#5425A8] px-1.5 py-0.2 text-[9px] font-extrabold text-[#FFD166]">
                  LV.{heroLevel}
                </span>
                <User className="h-3 w-3 text-[#8BE9FD]" />
              </div>
              <div className="text-[10px] text-[#FFD166]">{heroTitle}</div>
            </div>
          </button>
        </div>

        {/* Center: Star Fragments & Live Score */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#1f1654]/90 px-3 py-1 shadow-inner">
            <span className="text-xs font-bold text-[#FFD166] sm:text-sm">
              {save.christmasRestored ? 'Star Restored!' : `${starsCollected}/5 Fragments`}
            </span>
            <div className="hidden items-center gap-1 sm:flex">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span
                  key={idx}
                  className={`h-2.5 w-2.5 rounded-full transition-all duration-500 ${
                    idx < starsCollected
                      ? 'bg-[#FFD166] shadow-[0_0_8px_#FFD166] scale-110'
                      : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#8BE9FD]/35 bg-[#0d193d]/90 px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-[#8BE9FD]" />
            <span className="font-mono text-xs font-extrabold text-white sm:text-sm">
              {totalScore.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Right: Help, Badges, Ranks, Audio */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenHowToPlay}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#8BE9FD] transition hover:border-[#8BE9FD]/60 hover:bg-[#8BE9FD]/15 cursor-pointer"
            title="How to Play"
            aria-label="How to Play"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            onClick={onOpenBadges}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white transition hover:border-[#FF75B5]/60 hover:bg-[#FF75B5]/15 cursor-pointer"
            title="Badges & Secret Easter Eggs"
          >
            <Award className="h-4 w-4 text-[#FF75B5]" />
            <span className="hidden lg:inline">Badges</span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-[#FFD166]">
              {save.unlockedAchievements.length}
            </span>
          </button>

          <button
            onClick={onOpenLeaderboard}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white transition hover:border-[#FFD166]/60 hover:bg-[#FFD166]/15 cursor-pointer"
            title="North Pole Leaderboard"
          >
            <Trophy className="h-4 w-4 text-[#FFD166]" />
            <span className="hidden lg:inline">Ranks</span>
          </button>

          <button
            onClick={toggleMusicMute}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition cursor-pointer ${
              save.musicMuted
                ? 'border-white/15 bg-white/5 text-white/40 hover:text-white'
                : 'border-[#8BE9FD]/45 bg-[#8BE9FD]/15 text-[#8BE9FD]'
            }`}
            title={save.musicMuted ? 'Unmute Festive Music' : 'Mute Festive Music'}
            aria-label="Toggle Music"
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            onClick={toggleSfxMute}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition cursor-pointer ${
              save.sfxMuted
                ? 'border-white/15 bg-white/5 text-white/40 hover:text-white'
                : 'border-[#FFD166]/45 bg-[#FFD166]/15 text-[#FFD166]'
            }`}
            title={save.sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            aria-label="Toggle SFX"
          >
            {save.sfxMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
