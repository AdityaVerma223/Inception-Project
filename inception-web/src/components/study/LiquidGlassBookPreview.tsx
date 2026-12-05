import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { SoapBubbleMaterial, SoapBubbleSurface } from '@/components/soap-bubble';

interface LiquidGlassBookPreviewProps {
  src: string;
  alt: string;
}

const STUDY_LINES = [
  'Plan your week. Protect your focus.',
  'Small sessions every day beat last-minute cramming.',
  'One subject. One goal. No distractions.',
  'Review today, remember tomorrow.',
  'Start the timer. Done beats perfect.',
] as const;

const LIGHT_BOOK_MATERIAL = {
  iridescence: 0.5,
  oilCoverage: 0.73,
  oilEdgeFade: 2.33,
  clearCenter: 0.57,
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
  bottomShadeColor: '#ffffff',
} as const;

const DARK_BOOK_MATERIAL = {
  iridescence: 2,
  oilCoverage: 1,
  oilEdgeFade: 1,
  clearCenter: 0.73,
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
 * Liquid glass book preview for the Subject Manager card:
 * an SVG-refracted cover opens along the center spine to reveal the mountain folio
 * and a themed Bubble UI left page with five staggered study reminders.
 */
export function LiquidGlassBookPreview({ src, alt }: LiquidGlassBookPreviewProps) {
  const filterId = `lg-book-refract-${useId().replace(/:/g, '')}`;
  const stageRef = useRef<HTMLDivElement>(null);
  const theme = useDocumentTheme();

  return (
    <div ref={stageRef} className="lg-book-stage" data-theme={theme}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <defs>
          <filter id={filterId} x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.032"
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={10}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <SoapBubbleMaterial
        backdrop={stageRef}
        {...(theme === 'dark' ? DARK_BOOK_MATERIAL : LIGHT_BOOK_MATERIAL)}
      >
        <div className="lg-book-body">
          {/* Opened left page powered by the installed Bubble UI surface (DOM text stays above the glass) */}
          <div className="lg-book-left-panel">
            <SoapBubbleSurface radius={10} className="lg-book-left-surface">
              <div className="lg-book-lines">
                {STUDY_LINES.map((line, idx) => (
                  <p
                    key={line}
                    className="lg-book-line"
                    style={{ ['--line-idx' as string]: idx } as CSSProperties}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </SoapBubbleSurface>
          </div>

          {/* Right-hand folio holding the study landscape image */}
          <div className="lg-book-page">
            <img src={src} alt={alt} className="lg-book-photo" draggable={false} />
            <div className="lg-book-page-lens" style={{ filter: `url(#${filterId})` }} aria-hidden="true" />
            <div className="lg-book-spine-shadow" aria-hidden="true" />
            <div className="lg-book-sheen" aria-hidden="true" />
          </div>

          {/* Hinged translucent liquid glass cover that flips open on entrance */}
          <div className="lg-book-cover" aria-hidden="true">
            <div className="lg-book-cover-glaze" style={{ filter: `url(#${filterId})` }} />
            <div className="lg-book-cover-spine" />
          </div>
        </div>
      </SoapBubbleMaterial>
    </div>
  );
}
