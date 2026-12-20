import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, KeyRound, Lightbulb, XCircle } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { MissionResultCard } from '../components/MissionResultCard';

interface SecretCodeGameProps {
  onExit: () => void;
}

interface QuestionItem {
  id: number;
  category: 'Riddle' | 'Logic Puzzle' | 'Pattern' | 'Cipher';
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

const QUESTION_BANK: QuestionItem[] = [
  {
    id: 1,
    category: 'Riddle',
    prompt:
      'I guide the sleigh through blizzard skies when lanterns lose their glow. Eight others pull beside my reins, yet mine is the nose they know. Who am I?',
    options: ['Blitzen', 'Rudolph', 'Comet', 'Dasher'],
    correctIndex: 1,
    hint: 'Famous for a bright glowing red nose.',
    explanation:
      'Rudolph is the ninth reindeer whose glowing red nose illuminates the snowy sky ahead of Santa’s sleigh.',
  },
  {
    id: 2,
    category: 'Riddle',
    prompt:
      'I have no wings yet dance in air, I fall from clouds without a sound, and every crystal of my shape is uniquely crowned. What am I?',
    options: ['Icicle', 'Snowflake', 'Aurora', 'Tinsel'],
    correctIndex: 1,
    hint: 'Millions of these gently blanket the North Pole.',
    explanation:
      'Snowflakes drift silently from winter clouds and form intricate six-sided ice crystals.',
  },
  {
    id: 3,
    category: 'Pattern',
    prompt:
      'Complete the magical ornament pattern:  Star, Bell, Gift, Star, Bell, Gift, Star, ___ ?',
    options: ['Gift', 'Star', 'Bell', 'Snowflake'],
    correctIndex: 2,
    hint: 'The 3-item sequence repeats: Star → Bell → Gift.',
    explanation:
      'Following the repeating cycle [Star, Bell, Gift], the symbol immediately after Star is always Bell.',
  },
  {
    id: 4,
    category: 'Cipher',
    prompt:
      'Tinsel shifted every letter forward by +1 in the alphabet! Decode this secret vault password:  T U B S',
    options: ['SNOW', 'STAR', 'GIFT', 'BELL'],
    correctIndex: 1,
    hint: 'Shift each letter backward by 1: T→S, U→T, B→A, S→R.',
    explanation:
      'Shifting T-U-B-S back one letter in the alphabet spells S-T-A-R—the heart of our quest!',
  },
  {
    id: 5,
    category: 'Logic Puzzle',
    prompt:
      'Santa’s sleigh leaves the workshop at 11:45 PM and takes exactly 25 minutes to reach the first town. What time does Santa arrive?',
    options: ['12:05 AM', '12:10 AM', '12:15 AM', '11:70 PM'],
    correctIndex: 1,
    hint: '15 minutes reaches 12:00 AM midnight, leaving 10 minutes more.',
    explanation:
      '11:45 PM + 15 minutes = 12:00 AM (midnight), plus the remaining 10 minutes equals 12:10 AM.',
  },
  {
    id: 6,
    category: 'Pattern',
    prompt:
      'An elf stacks presents in rows: Row 1 has 2 gifts, Row 2 has 4 gifts, Row 3 has 8 gifts, Row 4 has 16 gifts. How many gifts are in Row 5?',
    options: ['24', '30', '32', '64'],
    correctIndex: 2,
    hint: 'Each row doubles the previous row.',
    explanation:
      'Because each row doubles (2, 4, 8, 16), Row 5 contains 16 × 2 = 32 gifts!',
  },
  {
    id: 7,
    category: 'Riddle',
    prompt:
      'What has bows you never shoot, hides surprises inside paper bright, and waits beneath an evergreen tree for Christmas morning light?',
    options: ['A Stocking', 'A Gift Box', 'A Garland', 'A Sled'],
    correctIndex: 1,
    hint: 'Wrapped with ribbon and placed under the tree.',
    explanation:
      'A wrapped Christmas gift box is tied with decorative bows and placed beneath the tree.',
  },
  {
    id: 8,
    category: 'Logic Puzzle',
    prompt:
      'Pip wrapped more toys than Jingle. Tinsel wrapped fewer toys than Jingle. Who wrapped the FEWEST toys?',
    options: ['Pip', 'Jingle', 'Tinsel', 'They tied'],
    correctIndex: 2,
    hint: 'Order them from most to least: Pip > Jingle > ...',
    explanation:
      'Since Pip > Jingle and Jingle > Tinsel, Tinsel wrapped the fewest toys.',
  },
  {
    id: 9,
    category: 'Riddle',
    prompt:
      'I hang by the fireplace empty at night, hoping by morning I am stuffed to delight. What am I?',
    options: ['A Wreath', 'A Candle', 'A Stocking', 'A Candy Cane'],
    correctIndex: 2,
    hint: 'Looks like a giant cozy winter sock.',
    explanation:
      'Christmas stockings are hung by the chimney so Santa can fill them with small treats and toys.',
  },
  {
    id: 10,
    category: 'Pattern',
    prompt:
      'Decode the North Pole lock number sequence:  3, 6, 12, 15, 30, 33, ___ ?',
    options: ['36', '60', '66', '45'],
    correctIndex: 2,
    hint: 'Alternating rule: ×2, then +3, then ×2, then +3...',
    explanation:
      '3 (×2)=6, (+3)=9? Wait: 3(+3)=6, (×2)=12, (+3)=15, (×2)=30, (+3)=33, so next is 33 × 2 = 66!',
  },
  {
    id: 11,
    category: 'Logic Puzzle',
    prompt:
      'There are 5 Star Fragments: Red, Pink, Gold, Blue, and Purple. Blue is in the middle. Gold is immediately left of Blue. Purple is at the far right. Which fragment is at spot #2?',
    options: ['Gold', 'Blue', 'Red', 'Purple'],
    correctIndex: 0,
    hint: 'Spot 3 is Blue, and Gold is immediately to Blue’s left (Spot 2).',
    explanation:
      'Since Blue is in Spot 3 and Gold sits immediately to its left, Gold must be in Spot 2!',
  },
  {
    id: 12,
    category: 'Riddle',
    prompt:
      'I am bent like a shepherd’s hook, striped in red and snowy white, and taste of cool peppermint. What am I?',
    options: ['Gingerbread Man', 'Candy Cane', 'Peppermint Bark', 'Ice Pop'],
    correctIndex: 1,
    hint: 'A classic J-shaped Christmas treat.',
    explanation:
      'Candy canes are striped red and white in the classic shepherd’s staff shape.',
  },
];

function pickRandomizedTen(): QuestionItem[] {
  const copy = [...QUESTION_BANK];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 10);
}

export const SecretCodeGame: React.FC<SecretCodeGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const diff = save.profile.difficulty;
  const diffMult = DIFFICULTY_CONFIG[diff].scoreMult;
  const startTime = diff === 'easy' ? 150 : diff === 'medium' ? 120 : 95;
  const passThreshold = diff === 'easy' ? 6 : 7;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(startTime);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [showHint, setShowHint] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{
    won: boolean;
    score: number;
    rank: RankGrade;
    newlyEarned: boolean;
    reason: string;
  } | null>(null);

  const startGame = () => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    setQuestions(pickRandomizedTen());
    setIdx(0);
    setTimeLeft(startTime);
    setHintsLeft(3);
    setShowHint(false);
    setSelectedOpt(null);
    setCorrectCount(0);
    setScore(0);
    setResult(null);
    setPhase('playing');
  };

  const finishMission = useCallback(
    (finalCorrect: number, rawScore: number, remTime: number, timedOut = false) => {
      const won = finalCorrect >= passThreshold;
      const total = Math.round((rawScore + (won ? remTime * 6 : 0)) * diffMult);
      const rank: RankGrade =
        won && finalCorrect >= 9 ? 'S' : won && finalCorrect >= 8 ? 'A' : won ? 'B' : 'C';
      const newlyEarned = won && !save.missions['secret-code'].completed;
      if (won) soundEngine.playStarFanfare();
      else soundEngine.playCoalHit();

      recordMissionResult('secret-code', {
        score: total,
        completed: won,
        rank: won ? rank : '-',
        achievementIds: finalCorrect >= 9 ? ['master-cryptographer'] : [],
      });

      setResult({
        won,
        score: total,
        rank,
        newlyEarned,
        reason: timedOut
          ? `Time expired! You solved ${finalCorrect}/10 vault questions (needed ${passThreshold}).`
          : won
          ? `You answered ${finalCorrect}/10 puzzles correctly and unlocked Boreal's clue vault for the Shard of Wisdom!`
          : `You solved ${finalCorrect}/10 questions (needed ${passThreshold} to crack the seal). Try again!`,
      });
      setPhase('ended');
    },
    [diffMult, passThreshold, recordMissionResult, save.missions]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishMission(correctCount, score, 0, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, finishMission, correctCount, score]);

  const current = questions[idx];

  const handleSelectOption = (optIdx: number) => {
    if (selectedOpt !== null || !current) return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    if (isCorrect) {
      soundEngine.playUnlock();
      setCorrectCount((c) => c + 1);
      setScore((s) => s + (showHint ? 130 : 180));
    } else {
      soundEngine.playCoalHit();
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelectedOpt(null);
      setShowHint(false);
    } else {
      finishMission(correctCount, score, timeLeft, false);
    }
  };

  return (
    <div className="relative z-20 mx-auto max-w-3xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#10143D]/90 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C084FC]">
            Mission 4 · Shard of Wisdom
          </span>
          <h2 className="font-display text-xl font-bold text-white">The Secret Christmas Code</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#8BE9FD]">
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#C084FC]">
            Q {Math.min(idx + 1, 10)}/10 · {correctCount} Right
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FFD166]">
            {score} pts
          </div>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#C084FC]/45 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5425A8]/60 text-[#FFD166]">
            <KeyRound className="h-9 w-9" />
          </div>
          <h3 className="font-display mt-3 text-2xl font-bold text-white">Crack the North Pole Vault</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Answer <strong className="text-[#C084FC]">10 randomized riddles, logic puzzles &amp; patterns</strong> within{' '}
            <strong className="text-[#8BE9FD]">{startTime} seconds</strong>! Score at least{' '}
            <strong className="text-[#FFD166]">{passThreshold}/10</strong> correct to unlock the Shard of Wisdom.
          </p>
          <button
            onClick={startGame}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#5425A8] via-[#FF75B5] to-[#8BE9FD] px-8 py-3.5 text-base font-extrabold text-white shadow-xl transition hover:scale-105 cursor-pointer"
          >
            Unlock Clue Ledger!
          </button>
        </div>
      )}

      {phase === 'playing' && current && (
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#C084FC]/45 bg-gradient-to-b from-[#241459]/95 to-[#10143D]/95 p-6 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD166]">
              <KeyRound className="h-3.5 w-3.5" />
              {current.category} · Question {idx + 1} of {questions.length}
            </span>

            <button
              disabled={showHint || hintsLeft <= 0 || selectedOpt !== null}
              onClick={() => {
                soundEngine.playClick();
                setHintsLeft((h) => h - 1);
                setShowHint(true);
              }}
              className="flex items-center gap-1 rounded-xl border border-[#8BE9FD]/45 bg-[#8BE9FD]/15 px-3 py-1 text-xs font-bold text-[#8BE9FD] transition hover:bg-[#8BE9FD]/25 disabled:opacity-40 cursor-pointer"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Use Hint ({hintsLeft} left)
            </button>
          </div>

          <p className="mt-4 rounded-2xl border border-white/10 bg-[#090d28]/80 p-4 text-base leading-relaxed text-white sm:text-lg">
            {current.prompt}
          </p>

          {showHint && (
            <div className="mt-3 rounded-xl border border-[#8BE9FD]/40 bg-[#8BE9FD]/10 px-4 py-2 text-xs text-[#8BE9FD]">
              <strong>Tinsel&apos;s Hint:</strong> {current.hint}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {current.options.map((opt, optIdx) => {
              const answered = selectedOpt !== null;
              const isCorrectChoice = optIdx === current.correctIndex;
              const isPicked = optIdx === selectedOpt;

              let btnStyle =
                'border-white/15 bg-white/5 text-white hover:border-[#FFD166] hover:bg-[#FFD166]/15';
              if (answered) {
                if (isCorrectChoice) {
                  btnStyle = 'border-[#34D399] bg-[#34D399]/20 text-[#34D399]';
                } else if (isPicked) {
                  btnStyle = 'border-[#E63946] bg-[#E63946]/25 text-rose-200';
                } else {
                  btnStyle = 'border-white/10 bg-white/5 text-white/45';
                }
              }

              return (
                <button
                  key={opt}
                  disabled={answered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition active:scale-[0.98] cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {answered && isCorrectChoice && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  {answered && isPicked && !isCorrectChoice && <XCircle className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-2xl border border-[#FFD166]/45 bg-[#10143D]/90 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-lg text-xs leading-relaxed text-[#E2ECFF] sm:text-sm">
                  <strong className="text-[#FFD166]">
                    {selectedOpt === current.correctIndex ? 'Correct! ' : 'Not quite! '}
                  </strong>
                  {current.explanation}
                </div>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD166] to-[#FF75B5] px-5 py-2.5 text-xs font-black text-[#10143D] shadow-lg transition hover:brightness-110 cursor-pointer"
                >
                  {idx + 1 < questions.length ? 'Next Puzzle' : 'Finish Vault'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {phase === 'ended' && result && (
        <MissionResultCard
          won={result.won}
          title="The Secret Christmas Code"
          shardName="Shard of Wisdom"
          score={result.score}
          rank={result.rank}
          newlyEarnedShard={result.newlyEarned}
          summary={result.reason}
          onReplay={startGame}
          onExit={onExit}
        />
      )}
    </div>
  );
};
