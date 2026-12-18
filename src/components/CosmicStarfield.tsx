import React, {useEffect, useRef} from 'react';

interface StarNode {
  nx: number;
  ny: number;
  radius: number;
  alpha: number;
  depth: number;
  color: string;
}

// Deterministic PRNG so the cosmos field is consistent across renders
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

// Crisp warm-white starlight palette (obsidian cosmos aesthetic)
const STAR_PALETTE = ['#f5f5f5', '#fafaf9', '#e4e4e7', '#e9e7f7', '#d4d4d8'];

function generateStars(count: number): StarNode[] {
  const rand = createRng(20261225);
  const stars: StarNode[] = [];
  for (let i = 0; i < count; i++) {
    const layerPick = rand();
    const depth = layerPick < 0.5 ? 0.25 : layerPick < 0.82 ? 0.55 : 0.95;
    const radius = depth < 0.4 ? 0.65 + rand() * 0.45 : depth < 0.7 ? 0.9 + rand() * 0.6 : 1.2 + rand() * 0.8;
    const alpha = depth < 0.4 ? 0.22 + rand() * 0.24 : depth < 0.7 ? 0.34 + rand() * 0.3 : 0.48 + rand() * 0.36;
    const color = STAR_PALETTE[Math.floor(rand() * STAR_PALETTE.length)];
    stars.push({
      nx: rand(),
      ny: rand(),
      radius,
      alpha,
      depth,
      color,
    });
  }
  return stars;
}

export const CosmicStarfield: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars = generateStars(150);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Barely-perceptible deep cosmos depth mist (keeps #0a0a0a pure black without lavender wash)
      const mist = ctx.createRadialGradient(
        width * 0.72 + currentX * 12,
        height * 0.22 + currentY * 10,
        0,
        width * 0.72 + currentX * 12,
        height * 0.22 + currentY * 10,
        Math.max(width, height) * 0.52,
      );
      mist.addColorStop(0, 'rgba(108, 92, 231, 0.04)');
      mist.addColorStop(0.55, 'rgba(108, 92, 231, 0.015)');
      mist.addColorStop(1, 'rgba(10, 10, 10, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, width, height);

      // Procedural warm-2200K stars across 3 parallax depth planes
      for (const star of stars) {
        const px = star.nx * width + currentX * star.depth * 22;
        const py = star.ny * height + currentY * star.depth * 18;
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(px, py, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const animateTowardPointer = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.08;
      currentY += dy * 0.08;
      draw();

      if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
        rafId = window.requestAnimationFrame(animateTowardPointer);
      } else {
        currentX = targetX;
        currentY = targetY;
        draw();
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || e.pointerType === 'touch') return;
      targetX = (e.clientX / Math.max(1, width) - 0.5) * -1;
      targetY = (e.clientY / Math.max(1, height) - 0.5) * -1;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animateTowardPointer);
      }
    };

    resize();
    window.addEventListener('resize', resize, {passive: true});
    window.addEventListener('pointermove', handlePointerMove, {passive: true});

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
