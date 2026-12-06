import { useEffect, useRef } from 'react';

/**
 * Recreates the reference/optimus canvas tetrahedron.
 * Pauses off-screen or when tab is hidden, adapts glyph ink to light/dark theme,
 * and draws a single static frame for prefers-reduced-motion.
 */
export function AnimatedTetrahedron() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chars = '░▒▓█▀▄▌▐│─┤├┴┬╭╮╰╯';
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(motionQuery?.matches);
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isDarkTheme = document.documentElement.dataset.theme === 'dark';
    let time = 0.7;
    let frameId = 0;

    const vertices = [
      { x: 0, y: 1, z: 0 },
      { x: -0.943, y: -0.333, z: -0.5 },
      { x: 0.943, y: -0.333, z: -0.5 },
      { x: 0, y: -0.333, z: 1 },
    ];

    const edges = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [2, 3],
      [3, 1],
    ];

    const faces = [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 1],
      [1, 3, 2],
    ];

    const rotateY = (p: { x: number; y: number; z: number }, angle: number) => ({
      x: p.x * Math.cos(angle) - p.z * Math.sin(angle),
      y: p.y,
      z: p.x * Math.sin(angle) + p.z * Math.cos(angle),
    });

    const rotateX = (p: { x: number; y: number; z: number }, angle: number) => ({
      x: p.x,
      y: p.y * Math.cos(angle) - p.z * Math.sin(angle),
      z: p.y * Math.sin(angle) + p.z * Math.cos(angle),
    });

    const rotateZ = (p: { x: number; y: number; z: number }, angle: number) => ({
      x: p.x * Math.cos(angle) - p.y * Math.sin(angle),
      y: p.x * Math.sin(angle) + p.y * Math.cos(angle),
      z: p.z,
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      ctx.clearRect(0, 0, rect.width, rect.height);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const scale = Math.min(rect.width, rect.height) * 0.35;

      ctx.font = '18px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const points: Array<{ x: number; y: number; z: number; char: string }> = [];

      for (const [i, j] of edges) {
        const v1 = vertices[i];
        const v2 = vertices[j];
        for (let t = 0; t <= 1; t += 0.05) {
          let pt = {
            x: v1.x + (v2.x - v1.x) * t,
            y: v1.y + (v2.y - v1.y) * t,
            z: v1.z + (v2.z - v1.z) * t,
          };
          pt = rotateY(pt, time * 0.4);
          pt = rotateX(pt, time * 0.3);
          pt = rotateZ(pt, time * 0.2);
          const depth = (pt.z + 1.5) / 3;
          const idx = Math.max(0, Math.min(Math.floor(depth * (chars.length - 1)), chars.length - 1));
          points.push({
            x: centerX + pt.x * scale,
            y: centerY - pt.y * scale,
            z: pt.z,
            char: chars[idx],
          });
        }
      }

      for (const [i, j, k] of faces) {
        const v1 = vertices[i];
        const v2 = vertices[j];
        const v3 = vertices[k];
        for (let u = 0; u <= 1; u += 0.12) {
          for (let v = 0; v <= 1 - u; v += 0.12) {
            const w = 1 - u - v;
            let pt = {
              x: v1.x * u + v2.x * v + v3.x * w,
              y: v1.y * u + v2.y * v + v3.y * w,
              z: v1.z * u + v2.z * v + v3.z * w,
            };
            pt = rotateY(pt, time * 0.4);
            pt = rotateX(pt, time * 0.3);
            pt = rotateZ(pt, time * 0.2);
            const depth = (pt.z + 1.5) / 3;
            const idx = Math.max(0, Math.min(Math.floor(depth * (chars.length - 1)), chars.length - 1));
            points.push({
              x: centerX + pt.x * scale,
              y: centerY - pt.y * scale,
              z: pt.z,
              char: chars[idx],
            });
          }
        }
      }

      points.sort((a, b) => a.z - b.z);

      const rgb = isDarkTheme ? '245, 245, 245' : '0, 0, 0';
      for (const point of points) {
        const alpha = Math.min(Math.max(0.15 + (point.z + 1.5) * 0.25, 0.12), 0.9);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fillText(point.char, point.x, point.y);
      }
    };

    const stopLoop = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const tick = () => {
      if (reducedMotion || !isInView || !isTabVisible) {
        frameId = 0;
        return;
      }
      drawFrame();
      time += 0.015;
      frameId = requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      if (reducedMotion) {
        stopLoop();
        drawFrame();
        return;
      }
      if (isInView && isTabVisible) {
        if (!frameId) frameId = requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    };

    resize();
    drawFrame();
    syncPlayback();

    const onResize = () => {
      resize();
      drawFrame();
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onVis = () => {
      isTabVisible = !document.hidden;
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVis);

    const onMotion = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncPlayback();
    };
    motionQuery?.addEventListener('change', onMotion);

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          isInView = Boolean(entry?.isIntersecting);
          syncPlayback();
        },
        { threshold: 0 }
      );
      io.observe(canvas);
    }

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.dataset.theme === 'dark';
      if (nextDark !== isDarkTheme) {
        isDarkTheme = nextDark;
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      stopLoop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      motionQuery?.removeEventListener('change', onMotion);
      io?.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ display: 'block' }}
      aria-hidden="true"
    />
  );
}
