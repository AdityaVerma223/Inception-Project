import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useAuth } from '@/lib/auth-context';
import { AnimatedSphere } from './AnimatedSphere';
import { CapabilityVisual, type CapabilityVisualType } from './CapabilitiesVisuals';
import { HowItWorksSection } from './HowItWorksSection';
import { InfrastructureSection } from './InfrastructureSection';
import { MetricsSection } from './MetricsSection';
import { IntegrationsSection } from './IntegrationsSection';
import { SecuritySection } from './SecuritySection';
import { DevelopersSection } from './DevelopersSection';
import { TestimonialsSection } from './TestimonialsSection';
import { CtaSection } from './CtaSection';

interface OptimusLandingProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
  ready?: boolean;
}

const HERO_WORDS = ['plan.', 'focus.', 'revise.', 'excel.'] as const;

const HERO_STATS = [
  { value: `${CONTENT.studyHub.items.length}`, label: 'study modules', category: 'PLANNING' },
  { value: `${CONTENT.focusModes.tracks.length}`, label: 'focus soundscapes', category: 'FOCUS' },
  {
    value: `${CONTENT.focusModes.presets.find((p) => p.id === 'pomodoro')?.minutes ?? 25} min`,
    label: 'focus sessions',
    category: 'FOCUS',
  },
  { value: '3 tiers', label: 'subject confidence', category: 'SUBJECTS' },
  { value: '0–99', label: 'priority ranking', category: 'INSIGHTS' },
] as const;

const CAPABILITIES: ReadonlyArray<{
  number: string;
  title: string;
  description: string;
  visual: CapabilityVisualType;
  section: StudySectionSlug;
}> = [
  {
    number: '01',
    title: 'Weekly Timetable',
    description:
      'Organize daily study blocks Monday through Sunday and launch any scheduled session in one click.',
    visual: 'timetable',
    section: 'timetable',
  },
  {
    number: '02',
    title: 'Academic Tasks',
    description:
      'Auto-sorted by urgency, priority, and subject confidence so your highest-impact work rises to the top.',
    visual: 'tasks',
    section: 'tasks',
  },
  {
    number: '03',
    title: 'Active Recall & Notes',
    description:
      'Flip subject-tagged flashcards for spaced recall and capture quick formulas in an auto-saved scratchpad.',
    visual: 'flashcards',
    section: 'flashcards',
  },
  {
    number: '04',
    title: 'Focus Timer & Soundscapes',
    description:
      'Pair Deep Work and Pomodoro countdowns with six client-side Web Audio tracks generated directly in the browser.',
    visual: 'focus',
    section: 'focus-timer',
  },
];

function CapabilityRow({
  feature,
  index,
  onSelect,
}: {
  feature: (typeof CAPABILITIES)[number];
  index: number;
  onSelect: (section: StudySectionSlug) => void;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group relative transition-all duration-700 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <button
        type="button"
        onClick={() => onSelect(feature.section)}
        className="w-full text-left flex flex-col lg:flex-row gap-8 lg:gap-16 py-12 lg:py-20 border-b border-foreground/10 cursor-pointer hover:bg-foreground/[0.02] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
      >
        <div className="shrink-0">
          <span className="font-mono text-sm text-muted-foreground">{feature.number}</span>
        </div>

        <div className="flex-1 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="inline-flex items-center gap-3 text-3xl lg:text-4xl font-display mb-4 group-hover:translate-x-2 transition-transform duration-500">
              <span>{feature.title}</span>
              <ArrowUpRight
                className="w-5 h-5 text-muted-foreground opacity-70 group-hover:opacity-100 transition-opacity shrink-0"
                aria-hidden="true"
              />
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">{feature.description}</p>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div className="w-48 h-40 text-foreground">
              <CapabilityVisual type={feature.visual} />
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

/**
 * Optimus-faithful landing showcase for Inception (Sections 1 & 2 implemented).
 */
export function OptimusLanding({ onNavigate, ready = true }: OptimusLandingProps) {
  const { user, isDemo, enterDemo } = useAuth();
  const heroRef = useRef<HTMLElement>(null);
  const capabilitiesRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [capabilitiesVisible, setCapabilitiesVisible] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [heroInView, setHeroInView] = useState(true);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  useEffect(() => {
    if (ready) setIsVisible(true);
  }, [ready]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setWordIndex(0);
        setIsVisible(true);
        setCapabilitiesVisible(true);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    let heroIo: IntersectionObserver | undefined;
    if (heroRef.current && typeof IntersectionObserver !== 'undefined') {
      heroIo = new IntersectionObserver(
        ([entry]) => setHeroInView(Boolean(entry?.isIntersecting)),
        { threshold: 0 }
      );
      heroIo.observe(heroRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      heroIo?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!ready || reducedMotion || !heroInView || !tabVisible) return;
    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_WORDS.length);
    }, 2500);
    return () => window.clearInterval(interval);
  }, [ready, reducedMotion, heroInView, tabVisible]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches || typeof IntersectionObserver === 'undefined') {
      setCapabilitiesVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setCapabilitiesVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (capabilitiesRef.current) observer.observe(capabilitiesRef.current);
    return () => observer.disconnect();
  }, []);

  const handleScrollToHowItWorks = () => {
    const target = document.getElementById('process') ?? capabilitiesRef.current;
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const activeWord = HERO_WORDS[wordIndex];

  return (
    <div className="optimus-landing opt-noise-overlay">
      {/* SECTION 1: HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden"
      >
        {/* Animated canvas sphere background */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] lg:w-[800px] lg:h-[800px] opacity-40 pointer-events-none">
          <AnimatedSphere />
        </div>

        {/* Subtle background grid lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`h-${i}`}
              className="absolute h-px bg-foreground/10"
              style={{ top: `${12.5 * (i + 1)}%`, left: 0, right: 0 }}
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={`v-${i}`}
              className="absolute w-px bg-foreground/10"
              style={{ left: `${8.33 * (i + 1)}%`, top: 0, bottom: 0 }}
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-12 pt-32 pb-14 lg:pt-40 lg:pb-16 my-auto">
          {/* Eyebrow */}
          <div
            className={`mb-8 transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground">
              <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
              The planner for modern students
            </span>
          </div>

          {/* Main headline */}
          <div className="mb-12">
            <h1
              className={`text-[clamp(3rem,12vw,10rem)] font-display leading-[0.9] tracking-tight transition-all duration-1000 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <span className="block">The planner</span>
              <span className="block">
                to{' '}
                <span className="relative inline-block">
                  <span className="sr-only">{activeWord}</span>
                  {reducedMotion ? (
                    <span className="inline-flex" aria-hidden="true">
                      {HERO_WORDS[0]}
                    </span>
                  ) : (
                    <span key={wordIndex} className="inline-flex" aria-hidden="true">
                      {activeWord.split('').map((char, i) => (
                        <span
                          key={`${wordIndex}-${i}`}
                          className="inline-block opt-char-in"
                          style={{ animationDelay: `${i * 50}ms` }}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  )}
                  <span
                    className="absolute -bottom-2 left-0 right-0 h-3 bg-foreground/10"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </h1>
          </div>

          {/* Description & CTAs */}
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-end">
            <p
              className={`text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-xl transition-all duration-700 delay-200 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              Subjects, tasks, timetables, focus timers, and insights. Plan them cleanly, stay
              consistent, and master every exam.
            </p>

            <div
              className={`flex flex-wrap items-center gap-4 transition-all duration-700 delay-300 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate('study', 'overview')}
                className="inline-flex items-center justify-center bg-foreground hover:bg-foreground/90 text-background px-8 h-14 text-base font-medium rounded-full cursor-pointer transition-colors group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span>Start planning</span>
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
                onClick={handleScrollToHowItWorks}
                className="inline-flex items-center justify-center h-14 px-8 text-base font-medium rounded-full border border-foreground/20 text-foreground bg-transparent hover:bg-foreground/5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                See how it works
              </button>
            </div>
          </div>
        </div>

        {/* Stats marquee */}
        <div
          className={`relative z-10 w-full overflow-hidden opt-marquee-band pb-12 lg:pb-16 transition-opacity duration-700 delay-500 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="flex opt-marquee whitespace-nowrap">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                className={`flex gap-16 pr-16 shrink-0 ${dupIndex === 1 ? 'opt-marquee-dup' : ''}`}
                aria-hidden={dupIndex === 1}
              >
                {HERO_STATS.map((stat, idx) => (
                  <div key={`${stat.label}-${idx}-${dupIndex}`} className="flex items-baseline gap-4">
                    <span className="text-4xl lg:text-5xl font-display">{stat.value}</span>
                    <span className="text-sm text-muted-foreground">
                      {stat.label}
                      <span className="block font-mono text-xs mt-1">{stat.category}</span>
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: CAPABILITIES */}
      <section
        id="capabilities"
        ref={capabilitiesRef}
        className="relative py-24 lg:py-32"
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="mb-16 lg:mb-24">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
              Capabilities
            </span>
            <h2
              className={`text-4xl lg:text-6xl font-display tracking-tight transition-all duration-700 ${
                capabilitiesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              Everything you need.
              <br />
              <span className="text-muted-foreground">Nothing you don&apos;t.</span>
            </h2>
          </div>

          <div>
            {CAPABILITIES.map((feature, index) => (
              <CapabilityRow
                key={feature.number}
                feature={feature}
                index={index}
                onSelect={(sec) => onNavigate('study', sec)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: PROCESS */}
      <HowItWorksSection />

      {/* SECTION 4: WEEKLY SCHEDULE (INFRASTRUCTURE) */}
      <InfrastructureSection />

      {/* SECTION 5: LIVE METRICS */}
      <MetricsSection />

      {/* SECTION 6: STUDY KIT MARQUEE (INTEGRATIONS) */}
      <IntegrationsSection onNavigate={onNavigate} />

      {/* SECTION 7: PRIVACY & ACCESS (SECURITY) */}
      <SecuritySection />

      {/* SECTION 8: FOR STUDENTS (DEVELOPERS) */}
      <DevelopersSection />

      {/* SECTIONS 9 & 10: WHY INCEPTION CAROUSEL & MADE FOR MARQUEE */}
      <TestimonialsSection onNavigate={onNavigate} />

      {/* SECTION 12: FINAL CTA */}
      <CtaSection onNavigate={onNavigate} />
    </div>
  );
}
