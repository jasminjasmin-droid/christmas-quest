import React from 'react';
import { PlayerProfile } from '../types/game';

/** High-craft custom vector artwork components to replace plain emoji placeholders */

export const ChristmasStarArt: React.FC<{ className?: string; glowing?: boolean }> = ({
  className = 'w-12 h-12',
  glowing = true,
}) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="starGrad" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#FFD166" />
        <stop offset="100%" stopColor="#FF75B5" />
      </radialGradient>
    </defs>
    {glowing && <circle cx="50" cy="50" r="42" fill="#FFD166" opacity="0.22" />}
    <path
      d="M50 6 L61 35 L92 38 L68 58 L75 90 L50 73 L25 90 L32 58 L8 38 L39 35 Z"
      fill="url(#starGrad)"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="50" cy="50" r="9" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

export const SantaMascotArt: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Hat */}
    <path d="M22 44 Q48 6 82 34 L72 46 L26 46 Z" fill="#E63946" stroke="#10143D" strokeWidth="2.5" />
    <circle cx="84" cy="34" r="8" fill="#FFFFFF" stroke="#10143D" strokeWidth="2" />
    <rect x="20" y="38" width="58" height="12" rx="6" fill="#FFFFFF" stroke="#10143D" strokeWidth="2" />
    {/* Face */}
    <circle cx="50" cy="58" r="22" fill="#FFD6BA" stroke="#10143D" strokeWidth="2.5" />
    {/* Rosy cheeks */}
    <circle cx="38" cy="60" r="4" fill="#FF75B5" opacity="0.65" />
    <circle cx="62" cy="60" r="4" fill="#FF75B5" opacity="0.65" />
    {/* Eyes */}
    <circle cx="42" cy="53" r="3" fill="#10143D" />
    <circle cx="58" cy="53" r="3" fill="#10143D" />
    <circle cx="43" cy="52" r="1" fill="#FFFFFF" />
    <circle cx="59" cy="52" r="1" fill="#FFFFFF" />
    {/* Beard */}
    <path
      d="M25 60 Q28 92 50 94 Q72 92 75 60 Q63 68 50 64 Q37 68 25 60 Z"
      fill="#FFFFFF"
      stroke="#10143D"
      strokeWidth="2.5"
    />
    {/* Nose */}
    <circle cx="50" cy="58" r="4.5" fill="#E63946" />
    {/* Mustache */}
    <path d="M36 64 Q44 59 50 64 Q56 59 64 64" fill="none" stroke="#DCEBFF" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const ElfArt: React.FC<{ className?: string; hatColor?: string }> = ({
  className = 'w-14 h-14',
  hatColor = '#FF75B5',
}) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Ears */}
    <polygon points="22,52 8,44 22,62" fill="#FFD6BA" stroke="#10143D" strokeWidth="2" />
    <polygon points="78,52 92,44 78,62" fill="#FFD6BA" stroke="#10143D" strokeWidth="2" />
    {/* Face */}
    <circle cx="50" cy="58" r="22" fill="#FFD6BA" stroke="#10143D" strokeWidth="2.5" />
    {/* Hat */}
    <path d="M24 44 L50 8 L76 44 Z" fill={hatColor} stroke="#10143D" strokeWidth="2.5" />
    <circle cx="50" cy="9" r="6" fill="#FFD166" stroke="#10143D" strokeWidth="2" />
    <rect x="22" y="38" width="56" height="10" rx="5" fill="#FFFFFF" stroke="#10143D" strokeWidth="2" />
    {/* Eyes & Smile */}
    <circle cx="42" cy="56" r="3" fill="#10143D" />
    <circle cx="58" cy="56" r="3" fill="#10143D" />
    <circle cx="36" cy="63" r="3.5" fill="#FF75B5" opacity="0.6" />
    <circle cx="64" cy="63" r="3.5" fill="#FF75B5" opacity="0.6" />
    <path d="M43 66 Q50 72 57 66" fill="none" stroke="#10143D" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const ReindeerArt: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {/* Antlers */}
    <path d="M36 32 L26 10 M30 19 L20 18 M33 24 L42 14" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
    <path d="M64 32 L74 10 M70 19 L80 18 M67 24 L58 14" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
    {/* Ears */}
    <ellipse cx="24" cy="42" rx="9" ry="5" transform="rotate(-25 24 42)" fill="#A46B3E" stroke="#10143D" strokeWidth="2" />
    <ellipse cx="76" cy="42" rx="9" ry="5" transform="rotate(25 76 42)" fill="#A46B3E" stroke="#10143D" strokeWidth="2" />
    {/* Head */}
    <ellipse cx="50" cy="56" rx="24" ry="25" fill="#B87A4B" stroke="#10143D" strokeWidth="2.5" />
    {/* Snout */}
    <ellipse cx="50" cy="67" rx="15" ry="11" fill="#E6B89C" />
    {/* Eyes */}
    <circle cx="40" cy="50" r="3.5" fill="#10143D" />
    <circle cx="60" cy="50" r="3.5" fill="#10143D" />
    <circle cx="41" cy="49" r="1.2" fill="#FFFFFF" />
    <circle cx="61" cy="49" r="1.2" fill="#FFFFFF" />
    {/* Glowing Red Nose */}
    <circle cx="50" cy="64" r="7" fill="#E63946" stroke="#FFFFFF" strokeWidth="1.5" />
    <circle cx="48" cy="62" r="2" fill="#FFFFFF" opacity="0.8" />
  </svg>
);

export const AvatarArt: React.FC<{ avatarId: PlayerProfile['avatarId']; className?: string }> = ({
  avatarId,
  className = 'w-12 h-12',
}) => {
  if (avatarId === 'apprentice') return <SantaMascotArt className={className} />;
  if (avatarId === 'frost-elf') return <ElfArt className={className} hatColor="#8BE9FD" />;
  if (avatarId === 'reindeer-rider') return <ReindeerArt className={className} />;
  return <ChristmasStarArt className={className} />;
};

export type ChristmasSymbolId =
  | 'tree'
  | 'santa-hat'
  | 'snowflake'
  | 'reindeer'
  | 'gift'
  | 'candy-cane'
  | 'star'
  | 'snowman'
  | 'bell'
  | 'stocking';

export const SymbolArt: React.FC<{ symbol: ChristmasSymbolId; className?: string }> = ({
  symbol,
  className = 'w-12 h-12',
}) => {
  switch (symbol) {
    case 'tree':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="42" y="75" width="16" height="15" rx="3" fill="#8B5A2B" />
          <polygon points="50,14 22,50 78,50" fill="#2EC4B6" stroke="#10143D" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="50,30 16,76 84,76" fill="#1B998B" stroke="#10143D" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="50" cy="14" r="6" fill="#FFD166" />
          <circle cx="40" cy="46" r="4" fill="#E63946" />
          <circle cx="60" cy="56" r="4" fill="#FF75B5" />
          <circle cx="38" cy="66" r="4" fill="#FFD166" />
          <circle cx="62" cy="68" r="4" fill="#8BE9FD" />
        </svg>
      );
    case 'santa-hat':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path d="M18 66 Q45 14 82 40 L68 68 Z" fill="#E63946" stroke="#10143D" strokeWidth="2.5" />
          <circle cx="84" cy="42" r="10" fill="#FFFFFF" stroke="#10143D" strokeWidth="2" />
          <rect x="14" y="62" width="60" height="16" rx="8" fill="#FFFFFF" stroke="#10143D" strokeWidth="2.5" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <g stroke="#8BE9FD" strokeWidth="5" strokeLinecap="round">
            <line x1="50" y1="12" x2="50" y2="88" />
            <line x1="17" y1="31" x2="83" y2="69" />
            <line x1="83" y1="31" x2="17" y2="69" />
          </g>
          <circle cx="50" cy="50" r="10" fill="#FFFFFF" stroke="#5425A8" strokeWidth="2.5" />
          <circle cx="50" cy="14" r="4" fill="#FFFFFF" />
          <circle cx="50" cy="86" r="4" fill="#FFFFFF" />
          <circle cx="19" cy="32" r="4" fill="#FFFFFF" />
          <circle cx="81" cy="68" r="4" fill="#FFFFFF" />
          <circle cx="81" cy="32" r="4" fill="#FFFFFF" />
          <circle cx="19" cy="68" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'reindeer':
      return <ReindeerArt className={className} />;
    case 'gift':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="20" y="36" width="60" height="48" rx="8" fill="#FF75B5" stroke="#10143D" strokeWidth="2.5" />
          <rect x="16" y="28" width="68" height="14" rx="5" fill="#E63946" stroke="#10143D" strokeWidth="2.5" />
          <rect x="44" y="28" width="12" height="56" fill="#FFD166" />
          <rect x="20" y="54" width="60" height="10" fill="#FFD166" />
          <ellipse cx="41" cy="22" rx="10" ry="7" fill="#FFD166" stroke="#10143D" strokeWidth="2" />
          <ellipse cx="59" cy="22" rx="10" ry="7" fill="#FFD166" stroke="#10143D" strokeWidth="2" />
        </svg>
      );
    case 'candy-cane':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M38 84 L38 36 A16 16 0 0 1 70 36 L70 44"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M38 84 L38 36 A16 16 0 0 1 70 36 L70 44"
            fill="none"
            stroke="#E63946"
            strokeWidth="16"
            strokeDasharray="10 12"
            strokeLinecap="butt"
          />
        </svg>
      );
    case 'star':
      return <ChristmasStarArt className={className} />;
    case 'snowman':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="68" r="22" fill="#FFFFFF" stroke="#8BE9FD" strokeWidth="2.5" />
          <circle cx="50" cy="38" r="15" fill="#FFFFFF" stroke="#8BE9FD" strokeWidth="2.5" />
          <rect x="35" y="18" width="30" height="6" rx="3" fill="#5425A8" />
          <rect x="40" y="7" width="20" height="13" rx="3" fill="#10143D" />
          <circle cx="45" cy="35" r="2.2" fill="#10143D" />
          <circle cx="55" cy="35" r="2.2" fill="#10143D" />
          <polygon points="50,38 63,41 50,43" fill="#FF9F1C" />
          <rect x="38" y="50" width="24" height="6" rx="3" fill="#E63946" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M50 18 C32 18 26 38 22 66 L78 66 C74 38 68 18 50 18 Z"
            fill="#FFD166"
            stroke="#10143D"
            strokeWidth="2.5"
          />
          <rect x="18" y="64" width="64" height="10" rx="5" fill="#FFD166" stroke="#10143D" strokeWidth="2.5" />
          <circle cx="50" cy="80" r="7" fill="#E63946" stroke="#10143D" strokeWidth="2" />
        </svg>
      );
    case 'stocking':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <path
            d="M36 24 L64 24 L64 60 L76 68 A11 11 0 0 1 64 86 L38 78 Q30 74 36 60 Z"
            fill="#E63946"
            stroke="#10143D"
            strokeWidth="2.5"
          />
          <rect x="32" y="16" width="36" height="13" rx="6" fill="#FFFFFF" stroke="#10143D" strokeWidth="2" />
        </svg>
      );
  }
};

export const ToyArt: React.FC<{ toyId: string; paintHex?: string; className?: string }> = ({
  toyId,
  paintHex = '#E63946',
  className = 'w-14 h-14',
}) => {
  switch (toyId) {
    case 'train':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <rect x="18" y="42" width="58" height="28" rx="6" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <rect x="52" y="24" width="22" height="22" rx="4" fill="#FFD166" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="24" y="26" width="10" height="16" rx="2" fill="#8BE9FD" />
          <circle cx="30" cy="74" r="9" fill="#10143D" stroke="#FFD166" strokeWidth="3" />
          <circle cx="52" cy="74" r="9" fill="#10143D" stroke="#FFD166" strokeWidth="3" />
          <circle cx="70" cy="74" r="9" fill="#10143D" stroke="#FFD166" strokeWidth="3" />
        </svg>
      );
    case 'bear':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="30" cy="28" r="10" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="70" cy="28" r="10" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="50" cy="44" r="22" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="50" cy="72" rx="20" ry="18" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="50" cy="50" rx="10" ry="7" fill="#FFFFFF" opacity="0.85" />
          <circle cx="42" cy="40" r="3" fill="#10143D" />
          <circle cx="58" cy="40" r="3" fill="#10143D" />
          <circle cx="50" cy="48" r="3.5" fill="#10143D" />
        </svg>
      );
    case 'robot':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <line x1="50" y1="10" x2="50" y2="24" stroke="#FFD166" strokeWidth="4" />
          <circle cx="50" cy="10" r="5" fill="#FF75B5" />
          <rect x="28" y="24" width="44" height="30" rx="8" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="41" cy="39" r="5" fill="#8BE9FD" />
          <circle cx="59" cy="39" r="5" fill="#8BE9FD" />
          <rect x="24" y="58" width="52" height="28" rx="8" fill={paintHex} stroke="#FFFFFF" strokeWidth="2" />
          <rect x="38" y="66" width="24" height="12" rx="3" fill="#FFD166" />
        </svg>
      );
    default: // globe
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="44" r="28" fill="#8BE9FD" fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="2.5" />
          <polygon points="50,24 34,54 66,54" fill={paintHex} />
          <circle cx="40" cy="36" r="2.5" fill="#FFFFFF" />
          <circle cx="60" cy="32" r="2.5" fill="#FFFFFF" />
          <rect x="28" y="68" width="44" height="16" rx="6" fill="#FFD166" stroke="#10143D" strokeWidth="2" />
        </svg>
      );
  }
};
