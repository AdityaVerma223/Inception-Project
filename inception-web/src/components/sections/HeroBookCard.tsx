import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { SoapBubbleMaterial, SoapBubbleSurface } from '@/components/soap-bubble';

const HERO_BOOK_LINES = [
  'Plan your week. Protect your focus.',
  'Small sessions every day beat last-minute cramming.',
  'One subject. One goal. No distractions.',
  'Review today, remember tomorrow.',
] as const;

const LIGHT_BOOK_MATERIAL = {
  glass: 0.95,
  iridescence: 0.5,
  filmScale: 4.85,
  oilOpacity: 1,
  oilCoverage: 0.73,
  oilEdge: 18,
  oilEdgeFade: 2.33,
  clearCenter: 0.57,
  thickness: 480,
  drainage: 0.35,
  swirl: 0.5,
  reflectivity: 1.3,
  refraction: 0.15,
  dispersion: 1,
  bevel: 14,
  windowLight: true,
  windowLength: 1.3,
  windowMargin: 0.85,
  windowBend: 0.75,
  windowSize: 0.75,
  windowWidth: 0.8,
  windowGradient: 0.96,
  windowHead: 0.7,
  windowTail: 0.6,
  glintSize: 1.65,
  glintIntensity: 0,
  glintDistance: -0.45,
  glintHeight: 0.65,
  windowIntensity: 0.85,
  windowTwin: false,
  bottomShade: true,
  bottomShadeColor: '#ffffff',
} as const;

const DARK_BOOK_MATERIAL = {
  iridescence: 2,
  oilCoverage: 1,
  oilEdgeFade: 1,
  clearCenter: 0.73,
} as const;

function readTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return theme;
}

function paintWateryBackdrop(canvas: HTMLCanvasElement, w: number, h: number) {
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Soft white to very pale blue-grey base gradient
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#ffffff');
  base.addColorStop(0.5, '#f4f7fc');
  base.addColorStop(1, '#e5edf7');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Large blurred light/water blobs with soft edges, no dark fills
  const blobs = [
    { x: w * 0.2, y: h * 0.22, r: w * 0.44, inner: 'rgba(255, 255, 255, 0.96)', outer: 'rgba(255, 255, 255, 0)' },
    { x: w * 0.78, y: h * 0.76, r: w * 0.5, inner: 'rgba(216, 230, 248, 0.85)', outer: 'rgba(235, 243, 253, 0)' },
    { x: w * 0.48, y: h * 0.46, r: w * 0.38, inner: 'rgba(232, 241, 252, 0.75)', outer: 'rgba(255, 255, 255, 0)' },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, b.inner);
    g.addColorStop(1, b.outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

/**
 * Homepage hero slideshow — Subject Manager glass book card.
 * - Uses a pre-painted HTMLCanvasElement backdrop in light mode for instant, zero-lag theme switches.
 * - Preserves dark mode and click wobble/squash + all animations unchanged.
 */
export function HeroBookCard() {
  const stageRef = useRef<HTMLDivElement>(null);
  const waterCanvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  useLayoutEffect(() => {
    const canvas = waterCanvasRef.current;
    if (!canvas || theme !== 'light') return;
    paintWateryBackdrop(canvas, 362, 240);
  }, [theme]);

  return (
    <div ref={stageRef} className="hbc-stage" data-theme={theme}>
      <canvas
        ref={waterCanvasRef}
        width={362}
        height={240}
        className="hbc-water-canvas"
        aria-hidden="true"
        style={{ display: theme === 'light' ? 'block' : 'none' }}
      />
      <SoapBubbleMaterial
        backdrop={theme === 'light' ? waterCanvasRef : stageRef}
        {...(theme === 'dark' ? DARK_BOOK_MATERIAL : LIGHT_BOOK_MATERIAL)}
      >
        {/* Spine divider */}
        <div className="hbc-spine" aria-hidden="true" />

        {/* Left page — glass surface with study lines above it */}
        <div className="hbc-left">
          <SoapBubbleSurface radius={8} interactive={0.6} className="hbc-surface">
            <div className="hbc-lines" aria-label="Study reminders">
              {HERO_BOOK_LINES.map((line, idx) => (
                <p
                  key={line}
                  className="hbc-line"
                  style={{ ['--hbc-line-idx' as string]: idx } as CSSProperties}
                >
                  {line}
                </p>
              ))}
            </div>
          </SoapBubbleSurface>
        </div>

        {/* Right page — decorative ruled lines to evoke a notebook */}
        <div className="hbc-right" aria-hidden="true">
          <SoapBubbleSurface radius={8} className="hbc-surface">
            <div className="hbc-ruled-lines">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="hbc-ruled-line" />
              ))}
            </div>
          </SoapBubbleSurface>
        </div>
      </SoapBubbleMaterial>
    </div>
  );
}
