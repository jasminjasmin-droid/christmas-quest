import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Eye, Move, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { MissionResultCard } from '../components/MissionResultCard';
import { ChristmasSymbolId, SymbolArt } from '../components/ChristmasArt';

interface MemoryMatchGameProps {
  onExit: () => void;
}

const SYMBOLS: Array<{ id: ChristmasSymbolId; label: string }> = [
  { id: 'tree', label: 'Christmas Tree' },
  { id: 'santa-hat', label: 'Santa Hat' },
  { id: 'snowflake', label: 'Snowflake' },
  { id: 'reindeer', label: 'Reindeer' },
  { id: 'gift', label: 'Gift Box' },
  { id: 'candy-cane', label: 'Candy Cane' },
  { id: 'star', label: 'Christmas Star' },
  { id: 'snowman', label: 'Snowman' },
  { id: 'bell', label: 'Gold Bell' },
  { id: 'stocking', label: 'Stocking' },
];

interface CardItem {
  uid: number;
  symbolId: ChristmasSymbolId;
  label: string;
  flipped: boolean;
  matched: boolean;
  wrong: boolean;
}

function buildDeck(pairCount: number): CardItem[] {
  const chosen = SYMBOLS.slice(0, pairCount);
  const doubled = [...chosen, ...chosen];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((s, idx) => ({
    uid: idx,
    symbolId: s.id,
    label: s.label,
    flipped: false,
    matched: false,
    wrong: false,
  }));
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const diff = save.profile.difficulty;
  const diffMult = DIFFICULTY_CONFIG[diff].scoreMult;

  const pairCount = diff === 'easy' ? 6 : diff === 'medium' ? 8 : 10;
  const startTime = diff === 'easy' ? 80 : diff === 'medium' ? 90 : 95;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [lockBoard, setLockBoard] = useState(false);
  const [timeLeft, setTimeLeft] = useState(startTime);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(2);
  const [result, setResult] = useState<{
    won: boolean;
    score: number;
    rank: RankGrade;
    newlyEarned: boolean;
  } | null>(null);

  const startGame = useCallback(() => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    setCards(buildDeck(pairCount));
    setSelected([]);
    setLockBoard(false);
    setMoves(0);
    setScore(0);
    setStreak(0);
    setHintsLeft(2);
    setTimeLeft(startTime);
    setResult(null);
    setPhase('playing');
  }, [pairCount, startTime]);

  const finishGame = useCallback(
    (won: boolean, rawScore: number, remainingSec: number, totalMoves: number) => {
      const efficiencyBonus = won ? Math.max(0, (pairCount * 2 - totalMoves) * 20) : 0;
      const finalScore = Math.round((rawScore + efficiencyBonus) * diffMult);
      const rank: RankGrade =
        won && remainingSec >= 35 ? 'S' : won && remainingSec >= 18 ? 'A' : won ? 'B' : 'C';
      const newlyEarned = won && !save.missions['memory-match'].completed;
      if (won) soundEngine.playStarFanfare();
      else soundEngine.playCoalHit();

      const achIds: string[] = [];
      if (won && remainingSec >= 15) achIds.push('sharp-memory');

      recordMissionResult('memory-match', {
        score: finalScore,
        completed: won,
        rank: won ? rank : '-',
        achievementIds: achIds,
      });

      setResult({ won, score: finalScore, rank, newlyEarned });
      setPhase('ended');
    },
    [diffMult, pairCount, recordMissionResult, save.missions]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishGame(false, score, 0, moves);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, finishGame, score, moves]);

  const handleCardClick = (uid: number) => {
    if (phase !== 'playing' || lockBoard) return;
    const clicked = cards.find((c) => c.uid === uid);
    if (!clicked || clicked.flipped || clicked.matched) return;

    soundEngine.playCardFlip();
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true, wrong: false } : c));
    setCards(updated);

    const nextSelected = [...selected, uid];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setLockBoard(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstId, secondId] = nextSelected;
      const firstCard = updated.find((c) => c.uid === firstId)!;
      const secondCard = updated.find((c) => c.uid === secondId)!;

      if (firstCard.symbolId === secondCard.symbolId) {
        setTimeout(() => {
          soundEngine.playMatch();
          const nextStreak = streak + 1;
          const pts = 90 + nextStreak * 30;
          const nextScore = score + pts;
          setStreak(nextStreak);
          setScore(nextScore);

          const matchedDeck = updated.map((c) =>
            c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setSelected([]);
          setLockBoard(false);

          if (matchedDeck.every((c) => c.matched)) {
            const timeBonus = timeLeft * 15;
            finishGame(true, nextScore + timeBonus, timeLeft, nextMoves);
          }
        }, 280);
      } else {
        // Wrong match shake animation
        setTimeout(() => {
          soundEngine.playCoalHit();
          setCards((curr) =>
            curr.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, wrong: true } : c
            )
          );
        }, 220);

        setTimeout(() => {
          setStreak(0);
          setCards((curr) =>
            curr.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false, wrong: false } : c
            )
          );
          setSelected([]);
          setLockBoard(false);
        }, 720);
      }
    }
  };

  const triggerHint = () => {
    if (hintsLeft <= 0 || lockBoard || phase !== 'playing') return;
    soundEngine.playSecretChime();
    setHintsLeft((h) => h - 1);
    setLockBoard(true);
    setCards((curr) => curr.map((c) => ({ ...c, flipped: true })));
    setTimeout(() => {
      setCards((curr) => curr.map((c) => (c.matched ? c : { ...c, flipped: false })));
      setSelected([]);
      setLockBoard(false);
    }, 1250);
  };

  const gridCols = diff === 'hard' ? 'grid-cols-4 sm:grid-cols-5' : 'grid-cols-4';

  return (
    <div className="relative z-20 mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#10143D]/90 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#8BE9FD]">
            Mission 2 · Shard of Wonder
          </span>
          <h2 className="font-display text-xl font-bold text-white">Elf Memory Match</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FFD166]">
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FF75B5]">
            <Move className="h-4 w-4" />
            {moves} Moves
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#8BE9FD]">
            {score} pts
          </div>
          {phase === 'playing' && (
            <button
              onClick={triggerHint}
              disabled={hintsLeft <= 0 || lockBoard}
              className="flex items-center gap-1 rounded-xl border border-[#8BE9FD]/45 bg-[#8BE9FD]/15 px-3 py-1.5 text-xs font-bold text-[#8BE9FD] transition hover:bg-[#8BE9FD]/25 disabled:opacity-40 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              Elf Peek ({hintsLeft})
            </button>
          )}
        </div>
      </div>

      {phase === 'ready' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#8BE9FD]/45 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex justify-center gap-3">
            <SymbolArt symbol="tree" className="h-16 w-16" />
            <SymbolArt symbol="snowflake" className="h-16 w-16" />
            <SymbolArt symbol="snowman" className="h-16 w-16" />
          </div>
          <h3 className="font-display mt-3 text-2xl font-bold text-white">Unscramble the Elf Vault</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Match <strong className="text-[#8BE9FD]">{pairCount} enchanted Christmas pairs</strong> ({diff.toUpperCase()} grid)
            within <strong className="text-[#FFD166]">{startTime} seconds</strong>! Fewer moves and faster clears
            boost your final score.
          </p>
          <button
            onClick={startGame}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#8BE9FD] via-[#5425A8] to-[#FF75B5] px-8 py-3.5 text-base font-extrabold text-white shadow-xl transition hover:scale-105 cursor-pointer"
          >
            Enter Card Vault!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className={`mx-auto grid max-w-2xl gap-2.5 sm:gap-3 ${gridCols}`}>
          {cards.map((card) => {
            const revealed = card.flipped || card.matched;
            return (
              <motion.button
                key={card.uid}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardClick(card.uid)}
                className={`perspective-1000 aspect-[4/5] w-full cursor-pointer ${
                  card.wrong ? 'animate-shake-wrong' : ''
                }`}
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-transform duration-300 ${
                    revealed ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back */}
                  <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#8BE9FD]/40 bg-gradient-to-br from-[#5425A8] to-[#10143D] shadow-lg">
                    <Sparkles className="h-6 w-6 text-[#FFD166]/80" />
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#8BE9FD]/80">
                      Quest
                    </span>
                  </div>

                  {/* Card Front */}
                  <div
                    className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 p-2 shadow-xl ${
                      card.wrong
                        ? 'border-[#E63946] bg-[#E63946]/25'
                        : card.matched
                        ? 'border-[#FFD166] bg-gradient-to-br from-[#5425A8]/80 to-[#192866]'
                        : 'border-[#FF75B5] bg-gradient-to-br from-[#23195c] to-[#10143D]'
                    }`}
                  >
                    <SymbolArt symbol={card.symbolId} className="h-12 w-12 sm:h-14 sm:w-14" />
                    <span className="mt-1 hidden text-[10px] font-bold text-[#8BE9FD] sm:block">
                      {card.label}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {phase === 'ended' && result && (
        <MissionResultCard
          won={result.won}
          title="Elf Memory Match"
          shardName="Shard of Wonder"
          score={result.score}
          rank={result.rank}
          newlyEarnedShard={result.newlyEarned}
          summary={
            result.won
              ? `Cleared all ${pairCount} pairs in ${moves} moves with ${timeLeft}s left! Pip recovered the Shard of Wonder!`
              : `Time ran out after ${moves} moves. Use Elf Peek early to map the board!`
          }
          onReplay={startGame}
          onExit={onExit}
        />
      )}
    </div>
  );
};
