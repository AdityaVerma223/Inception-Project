import { useEffect, useRef, useState } from 'react';
import { CONTENT } from '@/content';

const WEEKLY_SAMPLE_BLOCKS = [
  { course: 'Operating Systems', slot: 'Mon · 09:00 · Sample', duration: '50m' },
  { course: 'Linear Algebra', slot: 'Tue · 14:00 · Sample', duration: '45m' },
  { course: 'Cellular Biology', slot: 'Wed · 10:30 · Sample', duration: '25m' },
  { course: 'Past Paper Drill', slot: 'Thu · 11:00 · Sample', duration: '50m' },
  { course: 'Modern World History', slot: 'Fri · 15:00 · Sample', duration: '45m' },
  { course: 'Active Recall Review', slot: 'Sat · 10:00 · Sample', duration: '15m' },
] as const;

export function InfrastructureSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setInView(true);
    }

    const onMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsVisible(true);
    };
    mq?.addEventListener('change', onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    let observer: IntersectionObserver | undefined;
    if (sectionRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          const hit = Boolean(entry?.isIntersecting);
          setInView(hit);
          if (hit) setIsVisible(true);
        },
        { threshold: 0.1 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      mq?.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !inView || !tabVisible) return;
    const interval = window.setInterval(() => {
      setActiveSlot((prev) => (prev + 1) % WEEKLY_SAMPLE_BLOCKS.length);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [reducedMotion, inView, tabVisible]);

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left: Content & 3 Real Stats */}
          <div
            className={`transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
              Weekly schedule
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">
              Your week,
              <br />
              at a glance.
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Plan once, follow smoothly. Connect courses, confidence weights, and daily focus blocks
              across Monday through Sunday in one structured schedule.
            </p>

            {/* Three Real App Facts */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-display mb-2">7 days</div>
                <div className="text-sm text-muted-foreground">Weekly timetable</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-display mb-2">
                  {CONTENT.focusModes.presets.length} modes
                </div>
                <div className="text-sm text-muted-foreground">Focus presets</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-display mb-2">
                  {CONTENT.focusModes.tracks.length} tracks
                </div>
                <div className="text-sm text-muted-foreground">Audio soundscapes</div>
              </div>
            </div>
          </div>

          {/* Right: This week / On track Sample List */}
          <div
            className={`transition-all duration-700 delay-200 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
            }`}
          >
            <div className="border border-foreground/10">
              <div className="px-6 py-4 border-b border-foreground/10 flex items-center justify-between">
                <span className="text-sm font-mono text-muted-foreground">
                  This week <span className="opacity-75">· Sample</span>
                </span>
                <span className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" aria-hidden="true" />
                  On track
                </span>
              </div>

              <div>
                {WEEKLY_SAMPLE_BLOCKS.map((item, index) => (
                  <div
                    key={`${item.course}-${index}`}
                    className={`px-6 py-5 border-b border-foreground/5 last:border-b-0 flex items-center justify-between gap-4 transition-colors duration-300 ${
                      activeSlot === index ? 'bg-foreground/[0.03]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-300 ${
                          activeSlot === index ? 'bg-foreground' : 'bg-foreground/20'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{item.course}</div>
                        <div className="text-sm text-muted-foreground">{item.slot}</div>
                      </div>
                    </div>
                    <span className="font-mono text-sm text-muted-foreground shrink-0">
                      {item.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
