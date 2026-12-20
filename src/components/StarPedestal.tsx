import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Sparkles, Star } from 'lucide-react';
import { MISSIONS } from '../data/questData';
import { MissionProgress, MissionId } from '../types/game';

interface StarPedestalProps {
  missions: Record<MissionId, MissionProgress>;
  starsCollected: number;
  allFiveCollected: boolean;
  christmasRestored: boolean;
  onLaunchFinale: () => void;
}

export const StarPedestal: React.FC<StarPedestalProps> = ({
  missions,
  starsCollected,
  allFiveCollected,
  christmasRestored,
  onLaunchFinale,
}) => {
  const shardColors = ['#ff4b8b', '#5ee7ff', '#ffd700', '#c084fc', '#34d399'];

  // 5 outer points around a star
  const shardAngles = [-90, -18, 54, 126, 198];

  return (
    <div className="relative flex flex-col items-center justify-center rounded-3xl border border-white/15 bg-gradient-to-b from-[#1a1348]/85 via-[#0f173d]/90 to-[#090e26]/95 p-5 shadow-2xl backdrop-blur-md">
      <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#ffd700]">
        <Sparkles className="h-3.5 w-3.5" />
        <span>The Christmas Star Altar</span>
        <Sparkles className="h-3.5 w-3.5" />
      </div>

      {/* Central Star SVG */}
      <div className="relative my-2 flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
        <div
          className={`absolute inset-4 rounded-full blur-2xl transition-all duration-700 ${
            christmasRestored
              ? 'bg-[#ffd700]/45 scale-110'
              : allFiveCollected
              ? 'bg-[#ff4b8b]/35 animate-pulse'
              : 'bg-[#5ee7ff]/15'
          }`}
        />
        <svg viewBox="0 0 200 200" className="relative z-10 h-full w-full drop-shadow-[0_0_20px_rgba(255,215,0,0.45)]">
          {/* Pedestal ring */}
          <circle
            cx="100"
            cy="100"
            r="84"
            fill="none"
            stroke="rgba(94,231,255,0.22)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <circle
            cx="100"
            cy="100"
            r="68"
            fill="rgba(14, 22, 56, 0.7)"
            stroke={allFiveCollected ? '#ffd700' : 'rgba(255,255,255,0.14)'}
            strokeWidth="2"
          />

          {/* 5 Star Shards */}
          {MISSIONS.map((m, i) => {
            const done = missions[m.id]?.completed;
            const angleRad = (shardAngles[i] * Math.PI) / 180;
            const tipX = 100 + Math.cos(angleRad) * 72;
            const tipY = 100 + Math.sin(angleRad) * 72;
            const leftRad = ((shardAngles[i] - 28) * Math.PI) / 180;
            const rightRad = ((shardAngles[i] + 28) * Math.PI) / 180;
            const lx = 100 + Math.cos(leftRad) * 26;
            const ly = 100 + Math.sin(leftRad) * 26;
            const rx = 100 + Math.cos(rightRad) * 26;
            const ry = 100 + Math.sin(rightRad) * 26;
            const color = shardColors[i];

            return (
              <g key={m.id}>
                <polygon
                  points={`100,100 ${lx},${ly} ${tipX},${tipY} ${rx},${ry}`}
                  fill={done ? (christmasRestored ? '#ffd700' : color) : 'rgba(255,255,255,0.06)'}
                  stroke={done ? '#fff7cc' : 'rgba(94,231,255,0.3)'}
                  strokeWidth={done ? 2 : 1.2}
                  style={{
                    filter: done ? `drop-shadow(0 0 10px ${christmasRestored ? '#ffd700' : color})` : 'none',
                    transition: 'all 0.5s ease',
                  }}
                />
              </g>
            );
          })}

          {/* Core */}
          <circle
            cx="100"
            cy="100"
            r="16"
            fill={christmasRestored ? '#fffbe6' : allFiveCollected ? '#ffd700' : '#1b2559'}
            stroke="#ffd700"
            strokeWidth="2.5"
          />
          <text
            x="100"
            y="105"
            textAnchor="middle"
            fill={christmasRestored || allFiveCollected ? '#2c1654' : '#ffd700'}
            fontSize="13"
            fontWeight="800"
          >
            {christmasRestored ? '★' : `${starsCollected}/5`}
          </text>
        </svg>
      </div>

      {/* Status + Secret Final Level CTA */}
      {allFiveCollected ? (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onLaunchFinale}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ffd700] via-[#ff4b8b] to-[#5ee7ff] px-4 py-3 text-sm font-extrabold text-[#090d24] shadow-xl shadow-[#ffd700]/30 transition hover:brightness-110 cursor-pointer"
        >
          <Star className="h-4 w-4 fill-current" />
          {christmasRestored ? 'Replay Secret Finale: Aurora Sanctum' : 'UNLOCKED! Enter Secret Final Level'}
        </motion.button>
      ) : (
        <div className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-center text-xs text-[#b8f3ff]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#ffd700]" />
          <span>
            Collect <strong className="text-white">{5 - starsCollected} more Star Shard{5 - starsCollected === 1 ? '' : 's'}</strong> to unlock the Secret Final Level!
          </span>
        </div>
      )}
    </div>
  );
};
