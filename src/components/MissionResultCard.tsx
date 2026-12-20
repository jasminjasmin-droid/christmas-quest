import React from 'react';
import { motion } from 'framer-motion';
import { Home, RotateCcw, Sparkles, Star } from 'lucide-react';
import { RankGrade } from '../types/game';
import { ChristmasStarArt, SymbolArt } from './ChristmasArt';

interface MissionResultCardProps {
  won: boolean;
  title: string;
  shardName: string;
  score: number;
  rank: RankGrade;
  summary: string;
  newlyEarnedShard?: boolean;
  onReplay: () => void;
  onExit: () => void;
}

export const MissionResultCard: React.FC<MissionResultCardProps> = ({
  won,
  title,
  shardName,
  score,
  rank,
  summary,
  newlyEarnedShard,
  onReplay,
  onExit,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mx-auto my-6 max-w-lg rounded-3xl border border-[#FFD166]/45 bg-gradient-to-b from-[#25155c]/95 via-[#141c4a]/95 to-[#10143D]/95 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-8"
    >
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#FFD166]/70 bg-gradient-to-br from-[#FFD166]/20 to-[#FF75B5]/20 p-3 shadow-[0_0_30px_rgba(255,209,102,0.4)]">
        {won ? (
          <ChristmasStarArt className="h-full w-full animate-star-pulse" />
        ) : (
          <SymbolArt symbol="snowflake" className="h-full w-full" />
        )}
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#8BE9FD]">
        {won ? 'Mission Complete' : 'Blizzard Setback'}
      </div>

      <h3 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">{title}</h3>
      <p className="mt-2 text-sm text-[#d7e5ff]">{summary}</p>

      {won && (
        <div className="mt-4 rounded-2xl border border-[#FFD166]/40 bg-[#FFD166]/10 px-4 py-3 text-sm font-bold text-[#FFD166]">
          <div className="flex items-center justify-center gap-2">
            <Star className="h-4 w-4 fill-current" />
            <span>
              {newlyEarnedShard ? `Recovered ${shardName}!` : `${shardName} Shines Brighter!`}
            </span>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#090d28]/80 p-3">
          <div className="text-[11px] uppercase tracking-wider text-white/55">Final Score</div>
          <div className="font-mono mt-0.5 text-xl font-black text-[#8BE9FD]">
            {score.toLocaleString()}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#090d28]/80 p-3">
          <div className="text-[11px] uppercase tracking-wider text-white/55">Hero Rank</div>
          <div className="font-display mt-0.5 text-xl font-black text-[#FFD166]">
            {won ? rank : '-'}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onReplay}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#8BE9FD]/45 bg-[#8BE9FD]/15 px-4 py-3 text-sm font-extrabold text-[#8BE9FD] transition hover:bg-[#8BE9FD]/25 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
        <button
          onClick={onExit}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD166] to-[#FF75B5] px-4 py-3 text-sm font-extrabold text-[#10143D] shadow-lg transition hover:brightness-110 cursor-pointer"
        >
          <Home className="h-4 w-4" />
          <Sparkles className="h-4 w-4" />
          Adventure Hub
        </button>
      </div>
    </motion.div>
  );
};
