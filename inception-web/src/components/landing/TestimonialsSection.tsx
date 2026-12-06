import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { RouteId, StudySectionSlug } from '@/content';

interface TestimonialsSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
}

const WHY_INCEPTION_ITEMS: ReadonlyArray<{
  statement: string;
  tag: string;
  detail: string;
  fix: string;
  section: StudySectionSlug;
}> = [
  {
    statement:
      'Prioritize low-confidence subjects and urgent deadlines ahead of easier busywork every study day.',
    tag: 'Priority Engine',
    detail: 'Importance, urgency & confidence score',
    fix: 'Decision fatigue before finals',
    section: 'tasks',
  },
  {
    statement:
      'Keep courses, weekly timetable slots, and assignments aligned in one distraction-free study workspace.',
    tag: 'Weekly Schedule',
    detail: 'Monday–Sunday connected blocks',
    fix: 'Scattered deadlines across apps',
    section: 'timetable',
  },
  {
    statement:
      'Launch timed Deep Work or Pomodoro sprints with six built-in Web Audio tracks straight from any task.',
    tag: 'Focus Studio',
    detail: 'Timer presets & live audio synthesis',
    fix: 'Tab-switching and lost momentum',
    section: 'focus-timer',
  },
  {
    statement:
      'Review subject-tagged flashcards and monitor course readiness bars without subscriptions or ad clutter.',
    tag: 'Active Recall',
    detail: 'Mastery tracking & auto-saved notes',
    fix: 'Passive rereading before exams',
    section: 'flashcards',
  },
];

const MADE_FOR_WORDS: ReadonlyArray<{ label: string; section: StudySectionSlug }> = [
  { label: 'Assignments', section: 'tasks' },
  { label: 'Deadlines', section: 'tasks' },
  { label: 'Exams', section: 'subjects' },
  { label: 'Revision', section: 'flashcards' },
  { label: 'Focus sessions', section: 'focus-timer' },
  { label: 'Timetables', section: 'timetable' },
];

export function TestimonialsSection({ onNavigate }: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );

  const sectionRef = useRef<HTMLElement>(null);
  const inViewRef = useRef(true);
  const fadeTimerRef = useRef<number | null>(null);

  const transitionTo = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    if (reducedMotion) {
      setActiveIndex(nextIdx);
      setIsAnimating(false);
      return;
    }
    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    setIsAnimating(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setActiveIndex(nextIdx);
      setIsAnimating(false);
      fadeTimerRef.current = null;
    }, 260);
  };

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq?.addEventListener('change', onMotion);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    let observer: IntersectionObserver | undefined;
    if (sectionRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = Boolean(entry?.isIntersecting);
        },
        { threshold: 0.05 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      mq?.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || paused || !tabVisible) return;
    const interval = window.setInterval(() => {
      if (inViewRef.current) {
        transitionTo((activeIndex + 1) % WHY_INCEPTION_ITEMS.length);
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [activeIndex, reducedMotion, paused, tabVisible]);

  const activeItem = WHY_INCEPTION_ITEMS[activeIndex];

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
      className="relative py-32 lg:py-40 border-t border-foreground/10 lg:pb-14"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* SECTION 9: WHY INCEPTION CAROUSEL (01 / 04) */}
        <div className="flex items-center gap-4 mb-16">
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Why Inception
          </span>
          <div className="flex-1 h-px bg-foreground/10" aria-hidden="true" />
          <span className="font-mono text-xs text-muted-foreground">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(WHY_INCEPTION_ITEMS.length).padStart(2, '0')}
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-8">
            <div
              className={`transition-all duration-300 ${
                isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
              }`}
            >
              <p className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight text-foreground">
                {activeItem.statement}
              </p>
            </div>

            <div
              className={`mt-12 flex flex-wrap items-center gap-5 transition-opacity duration-300 ${
                isAnimating ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate('study', activeItem.section)}
                className="inline-flex items-center gap-2 px-3.5 py-2 border border-foreground/15 font-mono text-xs tracking-wider uppercase text-foreground hover:border-foreground/40 hover:bg-foreground/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>{activeItem.tag}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <p className="text-muted-foreground text-base">{activeItem.detail}</p>
            </div>
          </div>

          {/* Right Highlight: What it fixes + Controls */}
          <div className="lg:col-span-4 flex flex-col justify-center">
            <button
              type="button"
              onClick={() => onNavigate('study', activeItem.section)}
              className={`text-left p-8 border border-foreground/10 hover:border-foreground/30 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase block mb-4">
                What it fixes
              </span>
              <p className="font-display text-3xl md:text-4xl text-foreground">{activeItem.fix}</p>
            </button>

            <div className="flex gap-2 mt-8" role="tablist" aria-label="Why Inception highlights">
              {WHY_INCEPTION_ITEMS.map((item, idx) => (
                <button
                  key={item.tag}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show ${item.tag}`}
                  onClick={() => transitionTo(idx)}
                  className="py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span
                    className={`block h-2 transition-opacity duration-300 ${
                      idx === activeIndex
                        ? 'w-8 bg-foreground opacity-100'
                        : 'w-2 bg-foreground opacity-25 hover:opacity-50'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 10: MADE FOR MARQUEE */}
        <div className="mt-24 pt-12 border-t border-foreground/10">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase mb-8 text-center">
            Made for
          </p>
        </div>
      </div>

      <div className="w-full overflow-hidden opt-marquee-band">
        <div className="flex items-center opt-marquee">
          {[0, 1].map((setIdx) => (
            <div
              key={setIdx}
              className={`flex gap-16 pr-16 items-center shrink-0 ${setIdx === 1 ? 'opt-marquee-dup' : ''}`}
              aria-hidden={setIdx === 1}
            >
              {[...MADE_FOR_WORDS, ...MADE_FOR_WORDS].map((word, wordIdx) => (
                <button
                  key={`${setIdx}-${wordIdx}-${word.label}`}
                  type="button"
                  tabIndex={setIdx === 1 ? -1 : 0}
                  onClick={() => onNavigate('study', word.section)}
                  className="font-display text-xl md:text-2xl text-foreground/65 whitespace-nowrap hover:text-foreground cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {word.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
