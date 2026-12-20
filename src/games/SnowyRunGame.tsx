import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Heart } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { MissionResultCard } from '../components/MissionResultCard';
import { ReindeerArt } from '../components/ChristmasArt';

interface SnowyRunGameProps {
  onExit: () => void;
}

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'tree' | 'rock' | 'barrier' | 'owl';
}

interface Collectible {
  x: number;
  y: number;
  kind: 'star' | 'bell';
  collected: boolean;
}

const GOAL_DISTANCE = 1200;

export const SnowyRunGame: React.FC<SnowyRunGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const diff = save.profile.difficulty;
  const diffMult = DIFFICULTY_CONFIG[diff].scoreMult;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [hud, setHud] = useState({ distance: 0, score: 0, lives: 3, zone: 'Frosty Forest' });
  const [result, setResult] = useState<{
    won: boolean;
    score: number;
    rank: RankGrade;
    newlyEarned: boolean;
  } | null>(null);

  const actionsRef = useRef({ jumpQueued: false, ducking: false });

  const triggerJump = useCallback(() => {
    actionsRef.current.jumpQueued = true;
  }, []);

  const setDuck = useCallback((val: boolean) => {
    actionsRef.current.ducking = val;
  }, []);

  const startGame = useCallback(() => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    setResult(null);
    setHud({ distance: 0, score: 0, lives: 3, zone: 'Frosty Forest' });
    setPhase('playing');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setDuck(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') setDuck(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase, triggerJump, setDuck]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 780;
    const H = 400;
    const GROUND_Y = H - 64;
    canvas.width = W;
    canvas.height = H;

    let animId = 0;
    let lastTime = performance.now();

    let rudolphY = GROUND_Y - 48;
    let vy = 0;
    let jumpsUsed = 0;
    let invuln = 0;
    let distance = 0;
    let bonusScore = 0;
    let lives = 3;
    let spawnTimer = 0.7;
    let collectTimer = 0.5;
    let mountainOffset = 0;
    let runAnim = 0;

    const obstacles: Obstacle[] = [];
    const collectibles: Collectible[] = [];
    const sparkles: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }> = [];

    const speedFactor = diff === 'easy' ? 0.88 : diff === 'medium' ? 1.0 : 1.18;

    const finish = (won: boolean) => {
      cancelAnimationFrame(animId);
      const finalScore = Math.round((distance + bonusScore + (won ? lives * 150 : 0)) * diffMult);
      const rank: RankGrade =
        finalScore >= 2000 ? 'S' : finalScore >= 1550 ? 'A' : won ? 'B' : 'C';
      const newlyEarned = won && !save.missions['snowy-run'].completed;
      if (won) soundEngine.playStarFanfare();
      else soundEngine.playCoalHit();

      const achIds: string[] = [];
      if (finalScore >= 1200) achIds.push('sky-dasher');

      recordMissionResult('snowy-run', {
        score: finalScore,
        completed: won,
        rank: won ? rank : '-',
        achievementIds: achIds,
      });

      setResult({ won, score: finalScore, rank, newlyEarned });
      setPhase('ended');
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      runAnim += dt * 14;

      const progress = distance / GOAL_DISTANCE;
      const runSpeed = (310 + progress * 220) * speedFactor;
      const zone =
        distance >= 800 ? 'Starlight Ridge' : distance >= 400 ? 'Candy Village' : 'Frosty Forest';

      distance += (runSpeed * dt) / 10;
      mountainOffset = (mountainOffset + runSpeed * dt * 0.25) % W;
      if (invuln > 0) invuln = Math.max(0, invuln - dt);

      if (actionsRef.current.jumpQueued) {
        actionsRef.current.jumpQueued = false;
        if (jumpsUsed < 2) {
          vy = jumpsUsed === 0 ? -575 : -505;
          jumpsUsed += 1;
          soundEngine.playJump();
          for (let i = 0; i < 8; i++) {
            sparkles.push({
              x: 118,
              y: rudolphY + 42,
              vx: -40 - Math.random() * 80,
              vy: (Math.random() - 0.5) * 80,
              life: 1,
              color: jumpsUsed === 2 ? '#FFD166' : '#8BE9FD',
            });
          }
        }
      }

      const isDucking = actionsRef.current.ducking;
      const playerH = isDucking ? 28 : 48;
      const playerW = 48;
      const playerX = 95;

      vy += 1550 * dt;
      rudolphY += vy * dt;
      const floorY = GROUND_Y - playerH;
      if (rudolphY >= floorY) {
        rudolphY = floorY;
        vy = 0;
        jumpsUsed = 0;
      }

      // Spawn forest obstacles: rocks, trees, barriers, owls
      spawnTimer -= dt;
      if (spawnTimer <= 0 && distance < GOAL_DISTANCE - 95) {
        const minGap = Math.max(0.75, 1.38 - progress * 0.45) / speedFactor;
        spawnTimer = minGap + Math.random() * 0.58;
        const r = Math.random();
        if (r < 0.25 && distance > 180) {
          obstacles.push({ x: W + 40, y: GROUND_Y - 72, w: 42, h: 30, kind: 'owl' });
        } else if (r < 0.52) {
          obstacles.push({ x: W + 40, y: GROUND_Y - 52, w: 38, h: 52, kind: 'tree' });
        } else if (r < 0.78) {
          obstacles.push({ x: W + 40, y: GROUND_Y - 36, w: 42, h: 36, kind: 'rock' });
        } else {
          obstacles.push({ x: W + 40, y: GROUND_Y - 40, w: 32, h: 40, kind: 'barrier' });
        }
      }

      // Spawn magical stars & bells
      collectTimer -= dt;
      if (collectTimer <= 0 && distance < GOAL_DISTANCE - 40) {
        collectTimer = 0.72 + Math.random() * 0.7;
        collectibles.push({
          x: W + 30,
          y: GROUND_Y - (Math.random() < 0.5 ? 44 : 108),
          kind: Math.random() < 0.25 ? 'bell' : 'star',
          collected: false,
        });
      }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.x -= runSpeed * dt;

        const overlapX = playerX + playerW - 10 > ob.x + 5 && playerX + 8 < ob.x + ob.w - 5;
        const overlapY = rudolphY + playerH - 5 > ob.y + 5 && rudolphY + 5 < ob.y + ob.h - 4;

        if (overlapX && overlapY && invuln <= 0) {
          lives -= 1;
          invuln = 1.25;
          soundEngine.playCoalHit();
          if (lives <= 0) {
            setHud({ distance: Math.round(distance), score: Math.round(distance + bonusScore), lives: 0, zone });
            finish(false);
            return;
          }
        }
        if (ob.x + ob.w < -20) obstacles.splice(i, 1);
      }

      for (let i = collectibles.length - 1; i >= 0; i--) {
        const col = collectibles[i];
        col.x -= runSpeed * dt;
        const distSq =
          Math.pow(playerX + playerW / 2 - col.x, 2) +
          Math.pow(rudolphY + playerH / 2 - col.y, 2);
        if (!col.collected && distSq < 34 * 34) {
          col.collected = true;
          bonusScore += col.kind === 'bell' ? 90 : 60;
          soundEngine.playCatch(4);
          for (let s = 0; s < 8; s++) {
            sparkles.push({
              x: col.x,
              y: col.y,
              vx: (Math.random() - 0.5) * 140,
              vy: (Math.random() - 0.5) * 140,
              life: 1,
              color: '#FFD166',
            });
          }
        }
        if (col.collected || col.x < -30) collectibles.splice(i, 1);
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt * 2.2;
        if (s.life <= 0) sparkles.splice(i, 1);
      }

      setHud({
        distance: Math.min(GOAL_DISTANCE, Math.round(distance)),
        score: Math.round(distance + bonusScore),
        lives,
        zone,
      });

      if (distance >= GOAL_DISTANCE) {
        finish(true);
        return;
      }

      // === RENDER ===
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (zone === 'Frosty Forest') {
        sky.addColorStop(0, '#10143D');
        sky.addColorStop(1, '#1d2d6b');
      } else if (zone === 'Candy Village') {
        sky.addColorStop(0, '#2c1259');
        sky.addColorStop(1, '#5425A8');
      } else {
        sky.addColorStop(0, '#10143D');
        sky.addColorStop(1, '#3b1d7a');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Parallax Mountains
      ctx.fillStyle = 'rgba(139, 233, 253, 0.14)';
      for (let k = -1; k <= 2; k++) {
        const mx = k * 420 - (mountainOffset % 420);
        ctx.beginPath();
        ctx.moveTo(mx, GROUND_Y);
        ctx.lineTo(mx + 140, GROUND_Y - 125);
        ctx.lineTo(mx + 290, GROUND_Y - 45);
        ctx.lineTo(mx + 420, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }

      // Snowy Forest Ground
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = '#8BE9FD';
      ctx.fillRect(0, GROUND_Y, W, 5);

      // Finish Portal Preview near 1,200m
      if (GOAL_DISTANCE - distance < 100) {
        const portalX = W - (GOAL_DISTANCE - distance) * 7;
        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = '#FFD166';
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(portalX, GROUND_Y - 62, 24, 62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Magical Stars & Gold Bells
      for (const col of collectibles) {
        ctx.save();
        ctx.translate(col.x, col.y);
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#FFD166';
        ctx.fillStyle = '#FFD166';
        if (col.kind === 'star') {
          ctx.beginPath();
          for (let p = 0; p < 5; p++) {
            const a1 = (p * 2 * Math.PI) / 5 - Math.PI / 2;
            const a2 = a1 + Math.PI / 5;
            ctx.lineTo(Math.cos(a1) * 14, Math.sin(a1) * 14);
            ctx.lineTo(Math.cos(a2) * 6, Math.sin(a2) * 6);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 11, Math.PI, 0);
          ctx.lineTo(13, 10);
          ctx.lineTo(-13, 10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Vector Forest Obstacles
      for (const ob of obstacles) {
        if (ob.kind === 'tree') {
          ctx.fillStyle = '#78350F';
          ctx.fillRect(ob.x + ob.w / 2 - 5, ob.y + ob.h - 12, 10, 12);
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.moveTo(ob.x + ob.w / 2, ob.y);
          ctx.lineTo(ob.x, ob.y + ob.h - 10);
          ctx.lineTo(ob.x + ob.w, ob.y + ob.h - 10);
          ctx.closePath();
          ctx.fill();
          // Snow cap
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(ob.x + ob.w / 2, ob.y);
          ctx.lineTo(ob.x + ob.w / 2 - 9, ob.y + 16);
          ctx.lineTo(ob.x + ob.w / 2 + 9, ob.y + 16);
          ctx.closePath();
          ctx.fill();
        } else if (ob.kind === 'rock') {
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.moveTo(ob.x, ob.y + ob.h);
          ctx.lineTo(ob.x + 8, ob.y + 8);
          ctx.lineTo(ob.x + ob.w - 8, ob.y + 4);
          ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(ob.x + ob.w / 2, ob.y + 7, 13, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (ob.kind === 'barrier') {
          ctx.fillStyle = '#E63946';
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(ob.x, ob.y + 8, ob.w, 8);
          ctx.fillRect(ob.x, ob.y + 24, ob.w, 8);
        } else {
          // Frost Owl
          ctx.save();
          ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
          ctx.fillStyle = '#8BE9FD';
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#10143D';
          ctx.beginPath();
          ctx.arc(-5, -2, 3, 0, Math.PI * 2);
          ctx.arc(5, -2, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Vector Rudolph Character
      if (invuln <= 0 || Math.floor(invuln * 14) % 2 === 0) {
        ctx.save();
        ctx.translate(playerX + playerW / 2, rudolphY + playerH / 2);
        if (isDucking) ctx.scale(1.15, 0.7);
        const legSwing = rudolphY >= floorY - 2 ? Math.sin(runAnim) * 8 : 6;
        // Legs
        ctx.strokeStyle = '#7C4A26';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-10, 10);
        ctx.lineTo(-10 - legSwing, 23);
        ctx.moveTo(10, 10);
        ctx.lineTo(10 + legSwing, 23);
        ctx.stroke();
        // Body
        ctx.fillStyle = '#A46B3E';
        ctx.beginPath();
        ctx.ellipse(0, 4, 20, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(14, -10, 11, 0, Math.PI * 2);
        ctx.fill();
        // Antlers
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(12, -20);
        ctx.lineTo(8, -32);
        ctx.moveTo(16, -20);
        ctx.lineTo(22, -31);
        ctx.stroke();
        // Glowing Red Nose
        ctx.shadowBlur = 16;
        ctx.shadowColor = '#E63946';
        ctx.fillStyle = '#E63946';
        ctx.beginPath();
        ctx.arc(25, -10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const s of sparkles) {
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [phase, recordMissionResult, save.missions, diff, diffMult]);

  return (
    <div className="relative z-20 mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#10143D]/90 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFD166]">
            Mission 3 · Shard of Courage
          </span>
          <h2 className="font-display text-xl font-bold text-white">Rudolph&apos;s Snowy Run</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#8BE9FD]">
            {hud.zone}
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FFD166]">
            {hud.distance}m / {GOAL_DISTANCE}m
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5">
            {[0, 1, 2].map((i) => (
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

      {phase === 'ready' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#FFD166]/45 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex justify-center">
            <ReindeerArt className="h-20 w-20" />
          </div>
          <h3 className="font-display mt-3 text-2xl font-bold text-white">Dash Through the Snowy Forest!</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Help Rudolph travel <strong className="text-[#FFD166]">1,200 meters</strong> past snow-covered rocks,
            pine trees, and barriers to reach Santa&apos;s Workshop! Collect magical stars along the way.
          </p>
          <p className="mt-3 text-xs text-[#8BE9FD]">
            Jump &amp; Double-Jump: Space / W / Up / Tap Canvas · Duck Owls: Down / S / Duck Button
          </p>
          <button
            onClick={startGame}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#FFD166] via-[#FF75B5] to-[#5425A8] px-8 py-3.5 text-base font-extrabold text-white shadow-xl transition hover:scale-105 cursor-pointer"
          >
            Start Snowy Dash!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-3">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8BE9FD] via-[#FF75B5] to-[#FFD166] transition-all duration-150"
              style={{ width: `${Math.min(100, (hud.distance / GOAL_DISTANCE) * 100)}%` }}
            />
          </div>

          <div className="overflow-hidden rounded-3xl border-2 border-[#FFD166]/35 bg-[#090d28] shadow-2xl">
            <canvas
              ref={canvasRef}
              onPointerDown={() => triggerJump()}
              className="block h-auto w-full touch-none cursor-pointer"
            />
          </div>

          <div className="flex justify-center gap-4">
            <button
              onPointerDown={() => setDuck(true)}
              onPointerUp={() => setDuck(false)}
              onPointerLeave={() => setDuck(false)}
              className="flex h-12 flex-1 max-w-xs items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 text-sm font-bold text-white active:bg-[#8BE9FD]/30 cursor-pointer"
            >
              <ArrowDown className="h-5 w-5" />
              Hold to Duck
            </button>
            <button
              onPointerDown={triggerJump}
              className="flex h-12 flex-1 max-w-xs items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF75B5] to-[#FFD166] text-sm font-extrabold text-[#10143D] active:scale-95 cursor-pointer"
            >
              <ArrowUp className="h-5 w-5" />
              Jump (x2)
            </button>
          </div>
        </div>
      )}

      {phase === 'ended' && result && (
        <MissionResultCard
          won={result.won}
          title="Rudolph's Snowy Run"
          shardName="Shard of Courage"
          score={result.score}
          rank={result.rank}
          newlyEarnedShard={result.newlyEarned}
          summary={
            result.won
              ? 'Rudolph dashed cleanly through the snowy forest and claimed the Shard of Courage!'
              : `Rudolph made it ${hud.distance}m before hitting an obstacle. Jump back in and try again!`
          }
          onReplay={startGame}
          onExit={onExit}
        />
      )}
    </div>
  );
};
