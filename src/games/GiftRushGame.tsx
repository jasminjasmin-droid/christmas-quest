import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Heart, Shield, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_CONFIG } from '../data/questData';
import { useGameState } from '../state/GameStateContext';
import { RankGrade } from '../types/game';
import { MissionResultCard } from '../components/MissionResultCard';
import { SymbolArt } from '../components/ChristmasArt';

interface GiftRushGameProps {
  onExit: () => void;
}

interface FallingItem {
  id: number;
  x: number;
  y: number;
  vy: number;
  size: number;
  kind: 'gift-red' | 'gift-pink' | 'gift-gold' | 'star-ornament' | 'coal' | 'icicle' | 'magnet' | 'shield';
  rot: number;
  vrot: number;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  r: number;
}

export const GiftRushGame: React.FC<GiftRushGameProps> = ({ onExit }) => {
  const { save, recordMissionResult } = useGameState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const diff = save.profile.difficulty;
  const diffMult = DIFFICULTY_CONFIG[diff].scoreMult;
  const targetScore = diff === 'easy' ? 900 : diff === 'medium' ? 1200 : 1500;
  const roundDuration = diff === 'easy' ? 50 : diff === 'medium' ? 45 : 42;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [hud, setHud] = useState({
    score: 0,
    timeLeft: roundDuration,
    lives: 3,
    combo: 0,
    maxCombo: 0,
    wave: 1,
    shielded: false,
    magnet: false,
  });
  const [result, setResult] = useState<{
    won: boolean;
    score: number;
    rank: RankGrade;
    newlyEarned: boolean;
    reason: string;
  } | null>(null);

  const controlsRef = useRef({ left: false, right: false, pointerX: null as number | null });

  const startGame = useCallback(() => {
    soundEngine.initOnGesture();
    soundEngine.playClick();
    setResult(null);
    setHud({
      score: 0,
      timeLeft: roundDuration,
      lives: 3,
      combo: 0,
      maxCombo: 0,
      wave: 1,
      shielded: false,
      magnet: false,
    });
    setPhase('playing');
  }, [roundDuration]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') controlsRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') controlsRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 760;
    const H = 480;
    canvas.width = W;
    canvas.height = H;

    let animId = 0;
    let lastTime = performance.now();
    let spawnTimer = 0;
    let itemSeq = 0;
    let shake = 0;

    let sleighX = W / 2;
    const sleighW = 98;
    const sleighH = 34;
    const sleighY = H - 56;
    let sleighTilt = 0;

    let score = 0;
    let timeLeft = roundDuration;
    let lives = 3;
    let combo = 0;
    let maxCombo = 0;
    let wave = 1;
    let magnetTime = 0;
    let shieldActive = false;

    const items: FallingItem[] = [];
    const popups: Popup[] = [];
    const particles: Particle[] = [];
    const trail: Array<{ x: number; y: number; life: number }> = [];

    const finishMission = (won: boolean, reason: string) => {
      cancelAnimationFrame(animId);
      const finalScore = Math.round((score + (won ? lives * 100 : 0)) * diffMult);
      const rank: RankGrade =
        finalScore >= targetScore * 1.65
          ? 'S'
          : finalScore >= targetScore * 1.25
          ? 'A'
          : won
          ? 'B'
          : 'C';
      const newlyEarned = won && !save.missions['gift-rush'].completed;
      if (won) soundEngine.playStarFanfare();
      else soundEngine.playCoalHit();

      const achIds: string[] = [];
      if (maxCombo >= 10) achIds.push('combo-claus');

      recordMissionResult('gift-rush', {
        score: finalScore,
        completed: won,
        rank: won ? rank : '-',
        achievementIds: achIds,
      });

      setResult({ won, score: finalScore, rank, newlyEarned, reason });
      setPhase('ended');
    };

    const spawnBurst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.5 + Math.random() * 3.5;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color,
          life: 1,
          r: 2 + Math.random() * 3,
        });
      }
    };

    const diffSpeedFactor = diff === 'easy' ? 0.85 : diff === 'medium' ? 1.0 : 1.2;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      timeLeft = Math.max(0, timeLeft - dt);
      const elapsed = roundDuration - timeLeft;
      wave = elapsed > roundDuration * 0.66 ? 3 : elapsed > roundDuration * 0.33 ? 2 : 1;

      if (magnetTime > 0) magnetTime = Math.max(0, magnetTime - dt);
      if (shake > 0) shake = Math.max(0, shake - dt * 28);

      // Sleigh movement
      const speed = 490;
      let moveDir = 0;
      if (controlsRef.current.pointerX !== null) {
        const diffX = controlsRef.current.pointerX - sleighX;
        sleighX += diffX * Math.min(1, dt * 15);
        moveDir = Math.max(-1, Math.min(1, diffX / 40));
      } else {
        if (controlsRef.current.left) moveDir -= 1;
        if (controlsRef.current.right) moveDir += 1;
        sleighX += moveDir * speed * dt;
      }
      sleighX = Math.max(sleighW / 2 + 12, Math.min(W - sleighW / 2 - 12, sleighX));
      sleighTilt += (moveDir * 0.14 - sleighTilt) * Math.min(1, dt * 12);

      // Trail
      trail.push({ x: sleighX, y: sleighY + 14, life: 1 });
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= dt * 2.5;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      // Spawning
      const spawnInterval = (wave === 1 ? 0.64 : wave === 2 ? 0.48 : 0.38) / diffSpeedFactor;
      spawnTimer += dt;
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        const r = Math.random();
        let kind: FallingItem['kind'] = 'gift-red';
        const hazardChance = wave === 1 ? 0.22 : wave === 2 ? 0.3 : 0.36;

        if (r < hazardChance) {
          kind = wave >= 2 && Math.random() < 0.42 ? 'icicle' : 'coal';
        } else if (r < hazardChance + 0.06) {
          kind = Math.random() < 0.5 ? 'magnet' : 'shield';
        } else if (r < hazardChance + 0.12) {
          kind = 'star-ornament';
        } else if (r < hazardChance + 0.25) {
          kind = 'gift-gold';
        } else if (r < hazardChance + 0.58) {
          kind = 'gift-pink';
        }

        const baseSpeed = (wave === 1 ? 185 : wave === 2 ? 245 : 300) * diffSpeedFactor;
        items.push({
          id: ++itemSeq,
          x: 34 + Math.random() * (W - 68),
          y: -26,
          vy: baseSpeed + Math.random() * 85 + (kind === 'icicle' ? 55 : 0),
          size: kind === 'gift-gold' || kind === 'star-ornament' ? 20 : 22,
          kind,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 3.2,
        });
      }

      // Update items & collisions
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * dt;
        it.rot += it.vrot * dt;

        const isGood = it.kind !== 'coal' && it.kind !== 'icicle';
        if (magnetTime > 0 && isGood && it.y > 100) {
          it.x += (sleighX - it.x) * dt * 4.8;
        }

        const hitX = Math.abs(it.x - sleighX) < sleighW * 0.52 + it.size * 0.5;
        const hitY = it.y + it.size * 0.5 >= sleighY - 6 && it.y - it.size * 0.5 <= sleighY + sleighH;

        if (hitX && hitY) {
          items.splice(i, 1);
          if (it.kind === 'coal' || it.kind === 'icicle') {
            if (shieldActive) {
              shieldActive = false;
              soundEngine.playClick();
              spawnBurst(it.x, it.y, '#8BE9FD', 14);
              popups.push({ x: it.x, y: it.y - 10, text: 'SHIELD SAVED!', color: '#8BE9FD', life: 1 });
            } else {
              lives -= 1;
              combo = 0;
              shake = 10;
              soundEngine.playCoalHit();
              spawnBurst(it.x, it.y, '#E63946', 16);
              popups.push({
                x: it.x,
                y: it.y - 10,
                text: it.kind === 'coal' ? 'COAL! -1 Life' : 'ICICLE! -1 Life',
                color: '#FF75B5',
                life: 1,
              });
              if (lives <= 0) {
                setHud({
                  score,
                  timeLeft: Math.ceil(timeLeft),
                  lives: 0,
                  combo,
                  maxCombo,
                  wave,
                  shielded: shieldActive,
                  magnet: magnetTime > 0,
                });
                finishMission(false, 'Your rescue sleigh took too many coal and icicle hits!');
                return;
              }
            }
          } else if (it.kind === 'magnet') {
            magnetTime = 7;
            soundEngine.playUnlock();
            spawnBurst(it.x, it.y, '#C084FC', 14);
            popups.push({ x: it.x, y: it.y - 10, text: 'STAR MAGNET!', color: '#E879F9', life: 1 });
          } else if (it.kind === 'shield') {
            shieldActive = true;
            soundEngine.playUnlock();
            spawnBurst(it.x, it.y, '#8BE9FD', 14);
            popups.push({ x: it.x, y: it.y - 10, text: 'FROST SHIELD!', color: '#8BE9FD', life: 1 });
          } else {
            combo += 1;
            maxCombo = Math.max(maxCombo, combo);
            const mult = 1 + Math.min(4, Math.floor(combo / 4)) * 0.5;
            const basePts =
              it.kind === 'star-ornament'
                ? 200
                : it.kind === 'gift-gold'
                ? 150
                : it.kind === 'gift-pink'
                ? 80
                : 50;
            const gained = Math.round(basePts * mult);
            score += gained;
            soundEngine.playCatch(combo);
            const pColor =
              it.kind === 'gift-gold' || it.kind === 'star-ornament'
                ? '#FFD166'
                : it.kind === 'gift-pink'
                ? '#FF75B5'
                : '#E63946';
            spawnBurst(it.x, it.y, pColor, 12);
            popups.push({
              x: it.x,
              y: it.y - 10,
              text: `+${gained}${combo >= 4 ? ` (${combo}x)` : ''}`,
              color: it.kind === 'gift-gold' || it.kind === 'star-ornament' ? '#FFD166' : '#FFFFFF',
              life: 1,
            });
          }
          continue;
        }

        if (it.y > H + 36) items.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= dt * 2.2;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        popups[i].y -= dt * 42;
        popups[i].life -= dt * 1.4;
        if (popups[i].life <= 0) popups.splice(i, 1);
      }

      setHud({
        score,
        timeLeft: Math.ceil(timeLeft),
        lives,
        combo,
        maxCombo,
        wave,
        shielded: shieldActive,
        magnet: magnetTime > 0,
      });

      if (timeLeft <= 0) {
        const won = score >= targetScore;
        finishMission(
          won,
          won
            ? 'Time up! You saved the Christmas delivery with style and precision!'
            : `Time expired at ${score} points (needed ${targetScore}). Try catching golden gifts & stars!`
        );
        return;
      }

      // === RENDER ===
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#10143D');
      bg.addColorStop(0.55, '#2b1963');
      bg.addColorStop(1, '#101a4a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Aurora glow
      const aur = ctx.createRadialGradient(W * 0.5, 90, 20, W * 0.5, 90, 360);
      aur.addColorStop(0, 'rgba(139, 233, 253, 0.2)');
      aur.addColorStop(0.5, 'rgba(255, 117, 181, 0.12)');
      aur.addColorStop(1, 'transparent');
      ctx.fillStyle = aur;
      ctx.fillRect(0, 0, W, 250);

      // Snowy ground
      ctx.fillStyle = '#E6F4FF';
      ctx.beginPath();
      ctx.moveTo(0, H - 24);
      ctx.quadraticCurveTo(W / 2, H - 42, W, H - 24);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Sleigh trail
      const skin = save.profile.sleighTrailSkin;
      for (const t of trail) {
        ctx.beginPath();
        ctx.arc(t.x, t.y, 10 * t.life, 0, Math.PI * 2);
        ctx.fillStyle =
          skin === 'golden-cocoa'
            ? `rgba(255, 209, 102, ${t.life * 0.45})`
            : skin === 'aurora-prism'
            ? `rgba(139, 233, 253, ${t.life * 0.5})`
            : `rgba(255, 117, 181, ${t.life * 0.35})`;
        ctx.fill();
      }

      // Draw Falling Items (all custom Canvas vector shapes!)
      for (const it of items) {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot * 0.3);

        if (it.kind.startsWith('gift')) {
          const boxColor =
            it.kind === 'gift-gold' ? '#FFD166' : it.kind === 'gift-pink' ? '#FF75B5' : '#E63946';
          const ribbonColor = it.kind === 'gift-gold' ? '#E63946' : '#FFD166';
          ctx.shadowBlur = it.kind === 'gift-gold' ? 16 : 8;
          ctx.shadowColor = boxColor;
          ctx.fillStyle = boxColor;
          ctx.beginPath();
          ctx.roundRect(-15, -14, 30, 28, 5);
          ctx.fill();
          ctx.fillStyle = ribbonColor;
          ctx.fillRect(-3, -14, 6, 28);
          ctx.fillRect(-15, -3, 30, 6);
          ctx.beginPath();
          ctx.arc(-5, -16, 4.5, 0, Math.PI * 2);
          ctx.arc(5, -16, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (it.kind === 'star-ornament') {
          ctx.shadowBlur = 18;
          ctx.shadowColor = '#FFD166';
          ctx.fillStyle = '#FFD166';
          ctx.beginPath();
          for (let p = 0; p < 5; p++) {
            const a1 = (p * 2 * Math.PI) / 5 - Math.PI / 2;
            const a2 = a1 + Math.PI / 5;
            ctx.lineTo(Math.cos(a1) * 16, Math.sin(a1) * 16);
            ctx.lineTo(Math.cos(a2) * 7, Math.sin(a2) * 7);
          }
          ctx.closePath();
          ctx.fill();
        } else if (it.kind === 'coal') {
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#E63946';
          ctx.fillStyle = '#1f2937';
          ctx.beginPath();
          ctx.moveTo(-12, -6);
          ctx.lineTo(2, -14);
          ctx.lineTo(14, -4);
          ctx.lineTo(10, 12);
          ctx.lineTo(-10, 10);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (it.kind === 'icicle') {
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#8BE9FD';
          ctx.fillStyle = '#8BE9FD';
          ctx.beginPath();
          ctx.moveTo(-10, -16);
          ctx.lineTo(10, -16);
          ctx.lineTo(0, 18);
          ctx.closePath();
          ctx.fill();
        } else if (it.kind === 'magnet') {
          ctx.shadowBlur = 14;
          ctx.shadowColor = '#C084FC';
          ctx.fillStyle = '#5425A8';
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFD166';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 8, Math.PI, 0);
          ctx.stroke();
        } else if (it.kind === 'shield') {
          ctx.shadowBlur = 14;
          ctx.shadowColor = '#8BE9FD';
          ctx.fillStyle = '#0ea5e9';
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(-6, -6, 12, 12);
        }
        ctx.restore();
      }

      // Draw Vector Santa + Sleigh
      ctx.save();
      ctx.translate(sleighX, sleighY);
      ctx.rotate(sleighTilt);
      if (shieldActive) {
        ctx.beginPath();
        ctx.arc(0, 2, 58, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(139, 233, 253, 0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // Santa sitting in sleigh
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.arc(0, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD6BA';
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -19, 8, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(-9, -29);
      ctx.lineTo(0, -40);
      ctx.lineTo(9, -29);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -40, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Sleigh Runners & Body
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-46, 20);
      ctx.lineTo(44, 20);
      ctx.quadraticCurveTo(58, 18, 56, 7);
      ctx.stroke();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.roundRect(-44, -10, 88, 26, [8, 8, 16, 16]);
      ctx.fill();
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const pop of popups) {
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [phase, recordMissionResult, save.missions, save.profile.sleighTrailSkin, diff, diffMult, roundDuration, targetScore]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    controlsRef.current.pointerX = ((e.clientX - rect.left) * 760) / rect.width;
  };

  return (
    <div className="relative z-20 mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#10143D]/90 px-4 py-3 backdrop-blur">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF75B5]">
            Mission 1 · Shard of Generosity
          </span>
          <h2 className="font-display text-xl font-bold text-white">Santa&apos;s Gift Rush</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <div className="flex items-center gap-1 rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#8BE9FD]">
            <Clock className="h-4 w-4" />
            {hud.timeLeft}s
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-mono font-bold text-[#FFD166]">
            {hud.score} / {targetScore}
          </div>
          <div className="rounded-xl bg-[#090d28] px-3 py-1.5 font-bold text-[#FF75B5]">
            Wave {hud.wave}/3 {hud.combo >= 2 ? `· ${hud.combo}x` : ''}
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
            {hud.shielded && <Shield className="ml-1 h-4 w-4 text-[#8BE9FD]" />}
            {hud.magnet && <Sparkles className="ml-1 h-4 w-4 text-[#C084FC]" />}
          </div>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#FF75B5]/45 bg-[#10143D]/95 p-7 text-center shadow-2xl">
          <div className="mx-auto flex justify-center">
            <SymbolArt symbol="gift" className="h-20 w-20" />
          </div>
          <h3 className="font-display mt-3 text-2xl font-bold text-white">Catch the Falling Gifts!</h3>
          <p className="mt-2 text-sm text-[#d7e5ff]">
            Score at least <strong className="text-[#FFD166]">{targetScore} points</strong> before the{' '}
            <strong className="text-[#8BE9FD]">{roundDuration}-second</strong> timer ends to claim the{' '}
            <strong className="text-[#FF75B5]">Shard of Generosity</strong>! Catch Gold Gifts (+150) &amp;
            Star Ornaments (+200) while dodging coal &amp; icicles.
          </p>
          <p className="mt-3 text-xs text-[#8BE9FD]">
            Controls: Mouse/Touch drag on the canvas, Arrow Keys / A &amp; D, or Mobile Buttons.
          </p>
          <button
            onClick={startGame}
            className="mt-6 rounded-2xl bg-gradient-to-r from-[#E63946] via-[#FF75B5] to-[#FFD166] px-8 py-3.5 text-base font-extrabold text-white shadow-xl transition hover:scale-105 cursor-pointer"
          >
            Launch Rescue Sleigh!
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-3xl border-2 border-[#8BE9FD]/35 bg-[#090d28] shadow-2xl">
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
              className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white active:bg-[#8BE9FD]/30"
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
              className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white active:bg-[#8BE9FD]/30"
            >
              <ChevronRight className="h-7 w-7" />
            </button>
          </div>
        </div>
      )}

      {phase === 'ended' && result && (
        <MissionResultCard
          won={result.won}
          title="Santa's Gift Rush"
          shardName="Shard of Generosity"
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
