import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { type RouteId, type StudySectionSlug } from '@/content';
import { useAuth } from '@/lib/auth-context';
import { AnimatedTetrahedron } from './AnimatedTetrahedron';

interface CtaSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
}

export function CtaSection({ onNavigate }: CtaSectionProps) {
  const { user, isDemo, enterDemo } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
    }
    const onMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsVisible(true);
    };
    mq?.addEventListener('change', onMotion);

    let observer: IntersectionObserver | undefined;
    if (sectionRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setIsVisible(true);
            observer?.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      mq?.removeEventListener('change', onMotion);
      observer?.disconnect();
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    boxRef.current.style.setProperty('--opt-mx', `${x.toFixed(1)}%`);
    boxRef.current.style.setProperty('--opt-my', `${y.toFixed(1)}%`);
  };

  const handleScrollToFeatures = () => {
    document
      .getElementById('capabilities')
      ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          ref={boxRef}
          className={`relative border border-foreground transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          onMouseMove={handleMouseMove}
        >
          {/* Spotlight effect driven by CSS custom properties without React re-renders */}
          <div className="opt-cta-spotlight" aria-hidden="true" />

          <div className="relative z-10 px-8 lg:px-16 py-16 lg:py-24">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
              <div className="flex-1">
                <h2 className="text-4xl lg:text-7xl font-display tracking-tight mb-8 leading-[0.95]">
                  Ready to plan
                  <br />
                  your semester?
                </h2>

                <p className="text-xl text-muted-foreground mb-12 leading-relaxed max-w-xl">
                  Bring your subjects, deadlines, timetable, and focus sessions into one clear daily
                  routine.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('study', 'overview')}
                    className="inline-flex items-center justify-center bg-foreground hover:bg-foreground/90 text-background px-8 h-14 text-base font-medium rounded-full cursor-pointer transition-colors group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    <span>Start planning free</span>
                    <ArrowRight
                      className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                  {(!user || isDemo) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isDemo) onNavigate('study', 'overview');
                        else enterDemo({ route: 'study', section: 'overview' });
                      }}
                      className="inline-flex items-center justify-center h-14 px-8 text-base font-medium rounded-full border border-foreground/30 text-foreground bg-foreground/[0.06] hover:bg-foreground/[0.12] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                    >
                      Demo login
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleScrollToFeatures}
                    className="inline-flex items-center justify-center h-14 px-8 text-base font-medium rounded-full border border-foreground/20 text-foreground bg-transparent hover:bg-foreground/5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    See the features
                  </button>
                </div>

                <p className="text-sm text-muted-foreground mt-8 font-mono">Free for students</p>
              </div>

              <div className="hidden lg:flex items-center justify-center w-[500px] h-[500px] -mr-16">
                <AnimatedTetrahedron />
              </div>
            </div>
          </div>

          <div className="absolute top-0 right-0 w-32 h-32 border-b border-l border-foreground/10 pointer-events-none" aria-hidden="true" />
          <div className="absolute bottom-0 left-0 w-32 h-32 border-t border-r border-foreground/10 pointer-events-none" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
