import { useEffect, useRef, useState } from 'react';
import {
  createConfettiParticles,
  type ConfettiParticle,
} from '../utils/celebration';

interface ConfettiBurstProps {
  /** Incrementing this positive counter launches a celebratory confetti burst. */
  burstKey: number;
}

/**
 * Full-viewport GPU-friendly canvas confetti burst triggered on 100% success
 * across all matching games and geography exams.
 */
export function ConfettiBurst({ burstKey }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (burstKey <= 0 || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setIsActive(true);

    let rafId = 0;
    let secondWaveTimer = 0;
    let particles: ConfettiParticle[] = [];
    let startedAt = 0;

    const launch = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = createConfettiParticles(
        width,
        height,
        prefersReducedMotion ? 55 : 140
      );
      startedAt = performance.now();

      if (!prefersReducedMotion) {
        secondWaveTimer = window.setTimeout(() => {
          particles = [
            ...particles,
            ...createConfettiParticles(window.innerWidth, window.innerHeight, 75),
          ];
        }, 340);
      }

      const maxDurationMs = prefersReducedMotion ? 1800 : 4600;

      const tick = (now: number) => {
        const elapsed = now - startedAt;
        const w = window.innerWidth;
        const h = window.innerHeight;

        ctx.clearRect(0, 0, w, h);

        let aliveCount = 0;
        const fadeStart = maxDurationMs - 850;

        for (const p of particles) {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx + Math.sin(p.tiltAngle) * 0.65;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;
          p.tiltAngle += p.tiltSpeed;

          if (elapsed > fadeStart) {
            p.opacity = Math.max(
              0,
              1 - (elapsed - fadeStart) / Math.max(1, maxDurationMs - fadeStart)
            );
          }

          if (p.y < h + 40 && p.opacity > 0.01) {
            aliveCount += 1;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = p.color;

            // 3D-like paper flutter by scaling Y with cos(tiltAngle)
            const flutter = Math.max(0.22, Math.abs(Math.cos(p.tiltAngle)));
            if (p.shape === 'circle') {
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
              ctx.fill();
            } else {
              const rw = p.size;
              const rh = p.size * p.aspect * flutter;
              ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
            }
            ctx.restore();
          }
        }

        if (aliveCount > 0 && elapsed < maxDurationMs) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, w, h);
          setIsActive(false);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    // Wait one paint so the canvas mounts before drawing
    const mountTimer = window.setTimeout(launch, 16);

    return () => {
      window.clearTimeout(mountTimer);
      window.clearTimeout(secondWaveTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [burstKey]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="confetti-canvas"
      data-confetti-active="true"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120]"
    />
  );
}
