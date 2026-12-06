import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SoapBubbleMaterial, SoapBubbleSurface } from '@/components/soap-bubble';

interface LiquidGlassBookPreviewProps {
  src?: string;
  alt?: string;
}

const LEFT_BOOK_LINES = [
  'Plan your week. Protect your focus.',
  'Small sessions every day beat last-minute cramming.',
  'One subject. One goal. No distractions.',
  'Review today, remember tomorrow.',
  'Start the timer. Done beats perfect.',
] as const;

const RIGHT_BOOK_LINES = [
  'Track every subject in one place.',
  'Map upcoming exam dates clearly.',
  'Spot low-confidence courses early.',
  'Keep syllabus milestones balanced.',
  'Synced across light and dark mode.',
] as const;

const LIGHT_BOOK_MATERIAL = {
  glass: 0.9,
  iridescence: 0.45,
  filmScale: 4.2,
  oilOpacity: 0.65,
  oilCoverage: 0.5,
  oilEdge: 12,
  oilEdgeFade: 2.2,
  clearCenter: 0.78,
  bevel: 10,
  reflectivity: 0.9,
  refraction: 0.12,
  dispersion: 0.75,
  windowLight: false,
  bottomShade: false,
  paused: true,
  wobble: 0,
} as const;

const DARK_BOOK_MATERIAL = {
  glass: 0.9,
  iridescence: 1.35,
  filmScale: 4.2,
  oilOpacity: 0.72,
  oilCoverage: 0.65,
  oilEdge: 12,
  oilEdgeFade: 1.6,
  clearCenter: 0.8,
  bevel: 10,
  reflectivity: 0.9,
  refraction: 0.12,
  dispersion: 0.85,
  windowLight: false,
  bottomShade: false,
  paused: true,
  wobble: 0,
} as const;

function readDocumentTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'dark') return 'dark';
  if (explicit === 'light') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function useDocumentTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readDocumentTheme);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    const sync = () => setTheme(readDocumentTheme());
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    query?.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      query?.removeEventListener('change', sync);
    };
  }, []);

  return theme;
}

/**
 * Static, transparent two-page Bubble UI book preview for the Subject Manager card,
 * synced cleanly across light and dark modes with zero background or motion.
 */
export function LiquidGlassBookPreview({ alt = 'Subjects liquid glass book preview' }: LiquidGlassBookPreviewProps) {
  const lightBackdropRef = useRef<HTMLCanvasElement | null>(null);
  const darkBackdropRef = useRef<HTMLCanvasElement | null>(null);
  const theme = useDocumentTheme();

  useLayoutEffect(() => {
    const paint = (canvas: HTMLCanvasElement | null, color: string) => {
      if (!canvas) return;
      if (canvas.width !== 64) canvas.width = 64;
      if (canvas.height !== 64) canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 64, 64);
    };
    paint(lightBackdropRef.current, '#f6f6f7');
    paint(darkBackdropRef.current, '#131315');
  }, [theme]);

  return (
    <div className="lg-book-stage" data-theme={theme} role="img" aria-label={alt}>
      <canvas ref={lightBackdropRef} width={64} height={64} className="tasks-backdrop-layer" aria-hidden="true" />
      <canvas ref={darkBackdropRef} width={64} height={64} className="tasks-backdrop-layer" aria-hidden="true" />

      <SoapBubbleMaterial
        key={theme}
        backdrop={theme === 'dark' ? darkBackdropRef : lightBackdropRef}
        {...(theme === 'dark' ? DARK_BOOK_MATERIAL : LIGHT_BOOK_MATERIAL)}
      >
        <div className="lg-book-body">
          <div className="lg-book-page lg-book-page--left">
            <SoapBubbleSurface interactive={false} radius={10} className="lg-book-left-surface">
              <div className="lg-book-lines">
                {LEFT_BOOK_LINES.map((line) => (
                  <p key={line} className="lg-book-line">
                    {line}
                  </p>
                ))}
              </div>
            </SoapBubbleSurface>
          </div>

          <div className="lg-book-center-spine" aria-hidden="true" />

          <div className="lg-book-page lg-book-page--right">
            <SoapBubbleSurface interactive={false} radius={10} className="lg-book-right-surface">
              <div className="lg-book-lines">
                {RIGHT_BOOK_LINES.map((line) => (
                  <p key={line} className="lg-book-line">
                    {line}
                  </p>
                ))}
              </div>
            </SoapBubbleSurface>
          </div>
        </div>
      </SoapBubbleMaterial>
    </div>
  );
}
