import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flame, Heart, Home, RotateCcw, Sparkles, Star } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { ChristmasStarArt } from '../components/ChristmasArt';

interface FinalRestorationGameProps {
  onExit: () => void;
}

interface BossBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface StarBeam {
  x: number;
  y: number;
  vy: number;
}

interface StarCharge {
  x: number;
  y: number;
  vy: number;
  color: string;
}

interface Firework {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

export const FinalRestorationGame: React.FC<FinalRestorationGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const diffMult = DIFFICULTY_CONFIG[save.profile.difficulty].scoreMult;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'victory' | 'defeat'>('intro');
  const [hud, setHud] = useState({ bossHp: 100, lives: 4, score: 0, spiritCharge: 1 });
  const [finalScore, setFinalScore] = useState(0);
  const [finalRank, setFinalRank] = useState<RankGrade>('S');

  const controlsRef = useRef({ left: false, right: false, pointerX: null as number | null });

  const startBattle = useCallback(() => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    setHud({ bossHp: 100, lives: 4, score: 0, spiritCharge: 1 });
    setPhase('playing');
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 780;
    const H = 500;
    canvas.width = W;
    canvas.height = H;

    let animId = 0;
    let lastTime = performance.now();

    let sleighX = W / 2;
    const sleighY = H - 58;
    let bossX = W / 2;
    const bossY = 92;
    let bossDir = 1;
    let bossHp = 100;
    let lives = 4;
    let score = 0;
    let spiritLevel = 1;
    let invuln = 0;

    let shootTimer = 0;
    let boltTimer = 0;
    let chargeTimer = 0.8;
    let anglePhase = 0;

    const bolts: BossBolt[] = [];
    const beams: StarBeam[] = [];
    const charges: StarCharge[] = [];
    const particles: Firework[] = [];

    const shardPalette = ['#FF75B5', '#8BE9FD', '#FFD166', '#C084FC', '#34D399'];

    const spawnBurst = (x: number, y: number, color: string, count = 14) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const spd = 60 + Math.random() * 140;
        particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life: 1 });
      }
    };

    const finish = (won: boolean) => {
      cancelAnimationFrame(animId);
      const total = Math.round((score + (won ? lives * 300 + 1000 : 0)) * diffMult);
      const rank: RankGrade = total >= 2800 ? 'S' : total >= 2200 ? 'A' : won ? 'B' : 'C';
      setFinalScore(total);
      setFinalRank(rank);

      if (won) {
        soundEngine.playStarFanfare();
        recordMissionResult('final-restoration', {
          score: total,
          completed: true,
          rank,
          achievementIds: ['savior-of-christmas'],
        });
        setPhase('victory');
      } else {
        soundEngine.playCoalHit();
        recordMissionResult('final-restoration', {
          score: total,
          completed: false,
          rank: '-',
        });
        setPhase('defeat');
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      anglePhase += dt * 2.2;
      if (invuln > 0) invuln = Math.max(0, invuln - dt);

      if (controlsRef.current.pointerX !== null) {
        sleighX += (controlsRef.current.pointerX - sleighX) * Math.min(1, dt * 14);
      } else {
        if (controlsRef.current.left) sleighX -= 460 * dt;
        if (controlsRef.current.right) sleighX += 460 * dt;
      }
      sleighX = Math.max(46, Math.min(W - 46, sleighX));

      const bossSpeed = bossHp < 35 ? 210 : bossHp < 70 ? 155 : 110;
      bossX += bossDir * bossSpeed * dt;
      if (bossX > W - 90) bossDir = -1;
      if (bossX < 90) bossDir = 1;

      shootTimer += dt;
      const fireInterval = spiritLevel >= 3 ? 0.22 : spiritLevel === 2 ? 0.28 : 0.36;
      if (shootTimer >= fireInterval) {
        shootTimer = 0;
        beams.push({ x: sleighX, y: sleighY - 24, vy: -540 });
        if (spiritLevel >= 2) {
          beams.push({ x: sleighX - 18, y: sleighY - 16, vy: -540 });
          beams.push({ x: sleighX + 18, y: sleighY - 16, vy: -540 });
        }
      }

      boltTimer += dt;
      const boltCooldown = bossHp < 35 ? 0.55 : bossHp < 70 ? 0.72 : 0.92;
      if (boltTimer >= boltCooldown) {
        boltTimer = 0;
        const spread = bossHp < 40 ? [-110, 0, 110] : [-65, 65];
        for (const vx of spread) {
          bolts.push({ x: bossX, y: bossY + 34, vx: vx + (Math.random() - 0.5) * 35, vy: 245, r: 10 });
        }
      }

      chargeTimer -= dt;
      if (chargeTimer <= 0) {
        chargeTimer = 2.6;
        charges.push({
          x: 60 + Math.random() * (W - 120),
          y: -20,
          vy: 170,
          color: shardPalette[Math.floor(Math.random() * shardPalette.length)],
        });
      }

      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.y += b.vy * dt;
        const dist = Math.hypot(b.x - bossX, b.y - bossY);
        if (dist < 48) {
          beams.splice(i, 1);
          bossHp = Math.max(0, bossHp - 2.2);
          score += 35;
          spawnBurst(b.x, b.y, '#FFD166', 5);
          if (bossHp <= 0) {
            setHud({ bossHp: 0, lives, score, spiritCharge: spiritLevel });
            finish(true);
            return;
          }
          continue;
        }
        if (b.y < -20) beams.splice(i, 1);
      }

      for (let i = bolts.length - 1; i >= 0; i--) {
        const bo = bolts[i];
        bo.x += bo.vx * dt;
        bo.y += bo.vy * dt;
        if (invuln <= 0 && Math.abs(bo.x - sleighX) < 38 && Math.abs(bo.y - sleighY) < 22) {
          bolts.splice(i, 1);
          lives -= 1;
          spiritLevel = Math.max(1, spiritLevel - 1);
          invuln = 1.1;
          soundEngine.playCoalHit();
          spawnBurst(sleighX, sleighY, '#8BE9FD', 14);
          if (lives <= 0) {
            setHud({ bossHp: Math.ceil(bossHp), lives: 0, score, spiritCharge: spiritLevel });
            finish(false);
            return;
          }
          continue;
        }
        if (bo.y > H + 25) bolts.splice(i, 1);
      }

      for (let i = charges.length - 1; i >= 0; i--) {
        const c = charges[i];
        c.y += c.vy * dt;
        if (Math.abs(c.x - sleighX) < 44 && Math.abs(c.y - sleighY) < 28) {
          charges.splice(i, 1);
          spiritLevel = Math.min(3, spiritLevel + 1);
          score += 120;
          soundEngine.playUnlock();
          spawnBurst(c.x, c.y, c.color, 12);
          continue;
        }
        if (c.y > H + 20) charges.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 2.2;
        if (p.life <= 0) particles.splice(i, 1);
      }

      setHud({ bossHp: Math.ceil(bossHp), lives, score, spiritCharge: spiritLevel });

      // === RENDER ===
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#10143D');
      bg.addColorStop(0.55, '#5425A8');
      bg.addColorStop(1, '#10143D');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      for (let s = 0; s < 5; s++) {
        const a = anglePhase + (s * Math.PI * 2) / 5;
        const sx = bossX + Math.cos(a) * 68;
        const sy = bossY + Math.sin(a) * 34;
        ctx.fillStyle = shardPalette[s];
        ctx.shadowBlur = 12;
        ctx.shadowColor = shardPalette[s];
        ctx.beginPath();
        ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Vector Frozen Christmas Star & Boreal Core
      ctx.save();
      ctx.translate(bossX, bossY);
      ctx.shadowBlur = 24;
      ctx.shadowColor = '#8BE9FD';
      ctx.fillStyle = 'rgba(139, 233, 253, 0.25)';
      ctx.strokeStyle = '#8BE9FD';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      for (let p = 0; p < 5; p++) {
        const a1 = (p * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(Math.cos(a1) * 22, Math.sin(a1) * 22);
        ctx.lineTo(Math.cos(a2) * 10, Math.sin(a2) * 10);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.shadowBlur = 10;
      ctx.shadowColor = '#FFD166';
      ctx.fillStyle = '#FFD166';
      for (const b of beams) {
        ctx.fillRect(b.x - 3, b.y - 10, 6, 20);
      }
      ctx.shadowBlur = 0;

      for (const bo of bolts) {
        ctx.fillStyle = '#8BE9FD';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#8BE9FD';
        ctx.beginPath();
        ctx.arc(bo.x, bo.y, bo.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      for (const c of charges) {
        ctx.fillStyle = c.color;
        ctx.shadowBlur = 14;
        ctx.shadowColor = c.color;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Vector Santa Star-Sleigh
      if (invuln <= 0 || Math.floor(invuln * 14) % 2 === 0) {
        ctx.save();
        ctx.translate(sleighX, sleighY);
        ctx.fillStyle = '#E63946';
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-38, -12, 76, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFD6BA';
        ctx.beginPath();
        ctx.arc(0, -22, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E63946';
        ctx.beginPath();
        ctx.moveTo(-8, -26);
        ctx.lineTo(0, -37);
        ctx.lineTo(8, -26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [phase, recordMissionResult, diffMult]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    controlsRef.current.pointerX = ((e.clientX - rect.left) * 780) / rect.width;
  };

  return (
    <div className="relative z-20 mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FFD166]/45 bg-[#10143D]/95 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFD166]">
            Secret Final Level · The Aurora Sanctum
          </span>
          <h2 className="font-display text-xl font-bold text-white">Restore the Christmas Star</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#8BE9FD]">
            Ice Barrier: {hud.bossHp}%
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#FFD166]">
            <Flame className="h-4 w-4 text-[#FF75B5]" />
            Starbeam Lv.{hud.spiritCharge}
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5">
            {[0, 1, 2, 3].map((i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${
                  i < hud.lives ? 'fill-[#FF75B5] text-[#FF75B5]' : 'text-white/20'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {phase === 'intro' && (
        <div className="mx-auto max-w-2xl rounded-3xl border-2 border-[#FFD166]/55 bg-gradient-to-b from-[#2c165c]/95 to-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex justify-center">
            <ChristmasStarArt className="h-24 w-24 animate-star-pulse" />
          </div>
          <h3 className="font-story mt-4 text-2xl font-black text-[#FFD166] sm:text-3xl">
            The Aurora Sanctum Awakens!
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#e2ecff]">
            All five Star fragments unite! High above the North Pole Spire, the mischievous Frost Sprite{' '}
            <strong className="text-[#8BE9FD]">Boreal</strong> sealed the Christmas Star&apos;s heart inside an
            enchanted ice barrier. Pilot Santa&apos;s Star-Powered Sleigh, dodge frost bolts, collect{' '}
            <strong className="text-[#FFD166]">Spirit Sparks</strong> to power up triple Starbeams, and shatter the
            ice to save Christmas!
          </p>
          <button
            onClick={startBattle}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#FFD166] via-[#FF75B5] to-[#8BE9FD] px-9 py-4 text-base font-black text-[#10143D] shadow-2xl transition hover:scale-105 cursor-pointer"
          >
            Ignite Star-Powered Sleigh!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-3">
          <div className="h-3 w-full overflow-hidden rounded-full border border-white/15 bg-[#090d28]">
            <div
              className="h-full bg-gradient-to-r from-[#8BE9FD] via-[#FF75B5] to-[#FFD166] transition-all duration-150"
              style={{ width: `${hud.bossHp}%` }}
            />
          </div>

          <div className="overflow-hidden rounded-3xl border-2 border-[#FFD166]/45 bg-[#090d28] shadow-2xl">
            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerMove}
              onPointerLeave={() => {
                controlsRef.current.pointerX = null;
              }}
              className="block h-auto w-full touch-none cursor-crosshair"
            />
          </div>

          <div className="flex justify-center gap-4 sm:hidden">
            <button
              onPointerDown={() => {
                controlsRef.current.pointerX = null;
                controlsRef.current.left = true;
              }}
              onPointerUp={() => (controlsRef.current.left = false)}
              onPointerLeave={() => (controlsRef.current.left = false)}
              className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white"
            >
              <ChevronLeft className="h-7 w-7" />
            </button>
            <button
              onPointerDown={() => {
                controlsRef.current.pointerX = null;
                controlsRef.current.right = true;
              }}
              onPointerUp={() => (controlsRef.current.right = false)}
              onPointerLeave={() => (controlsRef.current.right = false)}
              className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white"
            >
              <ChevronRight className="h-7 w-7" />
            </button>
          </div>
        </div>
      )}

      {phase === 'victory' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-2xl rounded-3xl border-2 border-[#FFD166] bg-gradient-to-b from-[#2b155e]/95 via-[#131c4a]/95 to-[#10143D]/95 p-8 text-center shadow-[0_0_60px_rgba(255,209,102,0.35)]"
        >
          <div className="mx-auto flex justify-center">
            <ChristmasStarArt className="h-24 w-24 animate-star-pulse" />
          </div>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#FFD166]/20 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-[#FFD166]">
            <Sparkles className="h-4 w-4" />
            Christmas Restored!
          </div>
          <h3 className="font-story mt-3 text-3xl font-black text-white sm:text-4xl">
            Legendary Hero of the North Pole
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#e0edff]">
            The ice barrier shattered in a shower of golden aurora light! Touched by your courage, Boreal joined
            Santa and the Elves to celebrate—and the Christmas Star now shines brightly across the night sky.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#FFD166]/30 bg-[#090d28]/80 p-3.5">
              <div className="text-xs text-white/60">Finale Score</div>
              <div className="font-mono text-2xl font-black text-[#8BE9FD]">
                {finalScore.toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl border border-[#FFD166]/30 bg-[#090d28]/80 p-3.5">
              <div className="text-xs text-white/60">Legend Rank</div>
              <div className="font-display text-2xl font-black text-[#FFD166]">{finalRank}</div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={startBattle}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#8BE9FD]/45 bg-[#8BE9FD]/15 px-5 py-3 text-sm font-extrabold text-[#8BE9FD] hover:bg-[#8BE9FD]/25 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Replay Finale
            </button>
            <button
              onClick={onExit}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD166] to-[#FF75B5] px-5 py-3 text-sm font-extrabold text-[#10143D] shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <Star className="h-4 w-4 fill-current" />
              Celebrate in Adventure Hub
            </button>
          </div>
        </motion.div>
      )}

      {phase === 'defeat' && (
        <div className="mx-auto max-w-lg rounded-3xl border border-rose-400/40 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <h3 className="font-display mt-2 text-2xl font-bold text-white">The Frost Storm Pushed You Back!</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Boreal&apos;s barrier held at <strong className="text-[#8BE9FD]">{hud.bossHp}%</strong>. Catch falling
            Spirit Sparks to unleash triple Starbeams!
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={startBattle}
              className="flex-1 rounded-2xl bg-gradient-to-r from-[#FFD166] to-[#FF75B5] py-3 text-sm font-extrabold text-[#10143D] cursor-pointer"
            >
              Try Again
            </button>
            <button
              onClick={onExit}
              className="flex-1 rounded-2xl border border-white/20 bg-white/10 py-3 text-sm font-bold text-white cursor-pointer"
            >
              Return to Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
