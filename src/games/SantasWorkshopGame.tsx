import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Gift, Sparkles, Trash2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { MissionResultCard } from '../components/MissionResultCard';
import { ToyArt } from '../components/ChristmasArt';

interface SantasWorkshopGameProps {
  onExit: () => void;
}

const TOY_TYPES = [
  { id: 'train', label: 'Toy Train' },
  { id: 'bear', label: 'Teddy Bear' },
  { id: 'robot', label: 'Snow Bot' },
  { id: 'globe', label: 'Snow Globe' },
];

const PAINT_COLORS = [
  { id: 'red', label: 'Christmas Red', hex: '#E63946' },
  { id: 'pink', label: 'Candy Pink', hex: '#FF75B5' },
  { id: 'icy', label: 'Icy Blue', hex: '#8BE9FD' },
  { id: 'purple', label: 'Royal Purple', hex: '#5425A8' },
  { id: 'gold', label: 'Magical Gold', hex: '#FFD166' },
];

const FINISH_CHARMS = [
  { id: 'bow', label: 'Velvet Bow' },
  { id: 'star', label: 'Star Stamp' },
  { id: 'bell', label: 'Jingle Bell' },
];

const CHILD_NAMES = ['Mia', 'Leo', 'Chloe', 'Noah', 'Aria', 'Lucas', 'Maya', 'Eli', 'Zoe', 'Liam'];

interface ToyOrder {
  id: number;
  child: string;
  toy: (typeof TOY_TYPES)[number];
  paint: (typeof PAINT_COLORS)[number];
  charm: (typeof FINISH_CHARMS)[number];
  patience: number;
  maxPatience: number;
}

export const SantasWorkshopGame: React.FC<SantasWorkshopGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const diff = save.profile.difficulty;
  const diffMult = DIFFICULTY_CONFIG[diff].scoreMult;
  const targetOrders = diff === 'easy' ? 6 : diff === 'medium' ? 8 : 10;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [orders, setOrders] = useState<ToyOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [pickedToy, setPickedToy] = useState<string | null>(null);
  const [pickedPaint, setPickedPaint] = useState<string | null>(null);
  const [pickedCharm, setPickedCharm] = useState<string | null>(null);
  const [delivered, setDelivered] = useState(0);
  const [failed, setFailed] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [banner, setBanner] = useState('Select a wish ticket and assemble its matching toy!');
  const [result, setResult] = useState<{
    won: boolean;
    score: number;
    rank: RankGrade;
    newlyEarned: boolean;
  } | null>(null);

  const seqRef = useRef(1);
  const stateRef = useRef({ delivered: 0, failed: 0, score: 0 });
  stateRef.current = { delivered, failed, score };

  const makeOrder = useCallback(
    (difficultyBoost: number): ToyOrder => {
      const id = seqRef.current++;
      const baseTime = diff === 'easy' ? 30 : diff === 'medium' ? 24 : 20;
      const maxPatience = Math.max(13, baseTime - difficultyBoost * 0.9);
      return {
        id,
        child: CHILD_NAMES[Math.floor(Math.random() * CHILD_NAMES.length)],
        toy: TOY_TYPES[Math.floor(Math.random() * TOY_TYPES.length)],
        paint: PAINT_COLORS[Math.floor(Math.random() * PAINT_COLORS.length)],
        charm: FINISH_CHARMS[Math.floor(Math.random() * FINISH_CHARMS.length)],
        patience: maxPatience,
        maxPatience,
      };
    },
    [diff]
  );

  const finishMission = useCallback(
    (won: boolean, rawScore: number, failedCount: number) => {
      const finalScore = Math.round(rawScore * diffMult);
      const rank: RankGrade =
        won && failedCount === 0 && finalScore >= 1700
          ? 'S'
          : won && finalScore >= 1200
          ? 'A'
          : won
          ? 'B'
          : 'C';
      const newlyEarned = won && !save.missions['santas-workshop'].completed;
      if (won) soundEngine.playStarFanfare();
      else soundEngine.playCoalHit();

      recordMissionResult('santas-workshop', {
        score: finalScore,
        completed: won,
        rank: won ? rank : '-',
        achievementIds: won && failedCount === 0 ? ['master-toymaker'] : [],
      });

      setResult({ won, score: finalScore, rank, newlyEarned });
      setPhase('ended');
    },
    [diffMult, recordMissionResult, save.missions]
  );

  const startGame = () => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    seqRef.current = 1;
    const first = [makeOrder(0), makeOrder(0), makeOrder(0)];
    setOrders(first);
    setSelectedOrderId(first[0].id);
    setPickedToy(null);
    setPickedPaint(null);
    setPickedCharm(null);
    setDelivered(0);
    setFailed(0);
    setScore(0);
    setStreak(0);
    setBanner(`Build ${targetOrders} wish-list toys before 3 orders expire!`);
    setResult(null);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      setOrders((prev) => {
        let expiredCount = 0;
        const next: ToyOrder[] = [];
        for (const o of prev) {
          const p = o.patience - 0.5;
          if (p <= 0) {
            expiredCount += 1;
          } else {
            next.push({ ...o, patience: p });
          }
        }

        if (expiredCount > 0) {
          soundEngine.playCoalHit();
          const newFailed = stateRef.current.failed + expiredCount;
          setFailed(newFailed);
          setStreak(0);
          setBanner('Oh no! A child’s wish ticket timed out!');
          if (newFailed >= 3) {
            clearInterval(interval);
            finishMission(false, stateRef.current.score, newFailed);
            return next;
          }
        }

        while (next.length < 3 && stateRef.current.delivered + next.length < targetOrders + 2) {
          next.push(makeOrder(stateRef.current.delivered));
        }
        return next;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [phase, finishMission, makeOrder, targetOrders]);

  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.id === selectedOrderId)) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  const handleWrapAndShip = () => {
    if (phase !== 'playing') return;
    const target = orders.find((o) => o.id === selectedOrderId) || orders[0];
    if (!target) return;

    if (!pickedToy || !pickedPaint || !pickedCharm) {
      soundEngine.playClick();
      setBanner('Pick a Toy Base, Paint Color, and Magic Charm first!');
      return;
    }

    const isExact =
      pickedToy === target.toy.id &&
      pickedPaint === target.paint.id &&
      pickedCharm === target.charm.id;

    if (isExact) {
      soundEngine.playMatch();
      const nextStreak = streak + 1;
      const speedBonus = Math.round(target.patience * 6);
      const gained = 160 + nextStreak * 25 + speedBonus;
      const nextScore = score + gained;
      const nextDelivered = delivered + 1;

      setStreak(nextStreak);
      setScore(nextScore);
      setDelivered(nextDelivered);
      setPickedToy(null);
      setPickedPaint(null);
      setPickedCharm(null);
      setBanner(`Perfect toy for ${target.child}! +${gained} pts!`);

      if (nextDelivered >= targetOrders) {
        finishMission(true, nextScore, failed);
        return;
      }

      setOrders((prev) => {
        const remaining = prev.filter((o) => o.id !== target.id);
        remaining.push(makeOrder(nextDelivered));
        setSelectedOrderId(remaining[0]?.id ?? null);
        return remaining;
      });
    } else {
      soundEngine.playCoalHit();
      setStreak(0);
      setScore((s) => Math.max(0, s - 50));
      setBanner(`Doesn't match ${target.child}'s ticket! Check Toy, Color & Charm.`);
    }
  };

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];
  const activePaintObj = PAINT_COLORS.find((p) => p.id === pickedPaint);
  const activeToyObj = TOY_TYPES.find((t) => t.id === pickedToy);
  const activeCharmObj = FINISH_CHARMS.find((c) => c.id === pickedCharm);

  return (
    <div className="relative z-20 mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#10143D]/90 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#34D399]">
            Mission 5 · Shard of Joy
          </span>
          <h2 className="font-display text-xl font-bold text-white">Santa&apos;s Workshop</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#34D399]">
            Orders: {delivered}/{targetOrders}
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-rose-300">
            Missed: {failed}/3
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FFD166]">
            {score} pts {streak >= 2 ? `(${streak}x)` : ''}
          </div>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#FFD166]/45 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex justify-center gap-3">
            <ToyArt toyId="train" paintHex="#E63946" className="h-16 w-16" />
            <ToyArt toyId="bear" paintHex="#FF75B5" className="h-16 w-16" />
            <ToyArt toyId="robot" paintHex="#8BE9FD" className="h-16 w-16" />
          </div>
          <h3 className="font-display mt-3 text-2xl font-bold text-white">Workshop Assembly Rush!</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Fulfill <strong className="text-[#34D399]">{targetOrders} children&apos;s toy orders</strong> before 3
            tickets expire! Match the exact Toy, Paint Color, and Magic Charm, then hit{' '}
            <strong className="text-[#FFD166]">Wrap &amp; Ship</strong>.
          </p>
          <button
            onClick={startGame}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#E63946] via-[#FFD166] to-[#34D399] px-8 py-3.5 text-base font-extrabold text-[#10143D] shadow-xl transition hover:scale-105 cursor-pointer"
          >
            Open Toy Assembly Line!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#8BE9FD]/30 bg-[#0b1335]/90 px-4 py-2 text-center text-xs font-bold text-[#8BE9FD] sm:text-sm">
            {banner}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {orders.map((order) => {
              const isSelected = activeOrder?.id === order.id;
              const pct = Math.max(0, (order.patience / order.maxPatience) * 100);
              return (
                <button
                  key={order.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedOrderId(order.id);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#FFD166] bg-[#241659] shadow-[0_0_20px_rgba(255,209,102,0.25)] scale-[1.01]'
                      : 'border-white/15 bg-[#10143D]/85 hover:border-white/35'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-[#FFD166]">{order.child}&apos;s Wish</span>
                    <span className="flex items-center gap-1 text-[#8BE9FD]">
                      <Clock className="h-3.5 w-3.5" />
                      {Math.ceil(order.patience)}s
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-white">
                    <ToyArt toyId={order.toy.id} paintHex={order.paint.hex} className="h-9 w-9 shrink-0" />
                    <div className="min-w-0 leading-tight">
                      <div className="font-bold">{order.toy.label}</div>
                      <div className="text-[11px] text-white/75">
                        {order.paint.label} · {order.charm.label}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full transition-all duration-300 ${
                        pct < 30 ? 'bg-[#E63946]' : pct < 60 ? 'bg-[#FFD166]' : 'bg-[#34D399]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 rounded-3xl border border-white/15 bg-[#10143D]/90 p-4 lg:col-span-8">
              <div>
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#8BE9FD]">
                  1. Pick Toy Base
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TOY_TYPES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        soundEngine.playClick();
                        setPickedToy(t.id);
                      }}
                      className={`flex flex-col items-center rounded-2xl border p-2.5 transition cursor-pointer ${
                        pickedToy === t.id
                          ? 'border-[#FFD166] bg-[#FFD166]/20'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <ToyArt toyId={t.id} paintHex={activePaintObj?.hex || '#8BE9FD'} className="h-11 w-11" />
                      <span className="mt-1 text-[11px] font-bold text-white">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#FF75B5]">
                  2. Dip in Festive Paint
                </div>
                <div className="flex flex-wrap gap-2">
                  {PAINT_COLORS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        soundEngine.playClick();
                        setPickedPaint(p.id);
                      }}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        pickedPaint === p.id
                          ? 'border-white bg-white/20 text-white scale-105'
                          : 'border-white/15 bg-white/5 text-white/85 hover:border-white/40'
                      }`}
                    >
                      <span className="h-4 w-4 rounded-full" style={{ backgroundColor: p.hex }} />
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#FFD166]">
                  3. Add Magic Charm
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {FINISH_CHARMS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        soundEngine.playClick();
                        setPickedCharm(c.id);
                      }}
                      className={`flex items-center justify-center gap-2 rounded-2xl border p-2.5 text-xs font-bold transition cursor-pointer ${
                        pickedCharm === c.id
                          ? 'border-[#FFD166] bg-[#FFD166]/20 text-[#FFD166]'
                          : 'border-white/10 bg-white/5 text-white hover:border-white/30'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#FFD166]/35 bg-gradient-to-b from-[#241659] to-[#10143D] p-5 text-center lg:col-span-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#FFD166]">
                  Workbench Preview
                </div>
                {activeOrder && (
                  <div className="mt-1 text-xs text-[#8BE9FD]">
                    Building for <strong>{activeOrder.child}</strong>
                  </div>
                )}

                <div
                  className="mx-auto my-5 flex h-32 w-32 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/25 transition-all"
                  style={{
                    backgroundColor: activePaintObj ? `${activePaintObj.hex}2A` : 'rgba(255,255,255,0.04)',
                    borderColor: activePaintObj ? activePaintObj.hex : undefined,
                  }}
                >
                  {activeToyObj ? (
                    <ToyArt toyId={activeToyObj.id} paintHex={activePaintObj?.hex || '#FFFFFF'} className="h-16 w-16" />
                  ) : (
                    <span className="text-xs font-bold text-white/40">Select Toy</span>
                  )}
                  <div className="mt-1 text-[11px] font-bold text-white">
                    {activeCharmObj ? activeCharmObj.label : 'No Charm'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleWrapAndShip}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD166] via-[#FF75B5] to-[#34D399] px-4 py-3.5 text-sm font-extrabold text-[#10143D] shadow-xl transition hover:brightness-110 active:scale-95 cursor-pointer"
                >
                  <Gift className="h-4 w-4" />
                  Wrap &amp; Ship!
                </button>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setPickedToy(null);
                    setPickedPaint(null);
                    setPickedCharm(null);
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-bold text-white/70 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Bench
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'ended' && result && (
        <MissionResultCard
          won={result.won}
          title="Santa's Workshop"
          shardName="Shard of Joy"
          score={result.score}
          rank={result.rank}
          newlyEarnedShard={result.newlyEarned}
          summary={
            result.won
              ? 'Jingle and the workshop elves cheered! Every wish order shipped on time and the Shard of Joy is yours!'
              : 'Too many children’s orders expired in the rush. Steady your hands and try the shift again!'
          }
          onReplay={startGame}
          onExit={onExit}
        />
      )}
    </div>
  );
};
