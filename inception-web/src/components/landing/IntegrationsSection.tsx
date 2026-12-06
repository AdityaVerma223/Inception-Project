import { useEffect, useRef, useState } from 'react';
import type { RouteId, StudySectionSlug } from '@/content';

interface IntegrationsSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
}

const STUDY_KIT_CHIPS: ReadonlyArray<{
  name: string;
  category: string;
  section: StudySectionSlug;
}> = [
  { name: 'Subject Manager', category: 'Syllabus & Confidence', section: 'subjects' },
  { name: 'Academic Tasks', category: 'Priority Engine', section: 'tasks' },
  { name: 'Weekly Timetable', category: 'Mon–Sun Schedule', section: 'timetable' },
  { name: 'Focus Timer & Orb', category: 'Pomodoro & Deep Work', section: 'focus-timer' },
  { name: 'Focus Soundscapes', category: '6 Web Audio Tracks', section: 'soundscapes' },
  { name: 'Active Recall', category: 'Flashcard Decks', section: 'flashcards' },
  { name: 'Quick Scratchpad', category: 'Auto-saved Notes', section: 'flashcards' },
  { name: 'Study Progress', category: 'Readiness Insights', section: 'progress' },
  { name: 'Command Palette', category: 'Keyboard Search', section: 'overview' },
  { name: 'Cloud Sync', category: 'Account Backup', section: 'overview' },
];

export function IntegrationsSection({ onNavigate }: IntegrationsSectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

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
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="study-kit" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`text-center max-w-3xl mx-auto mb-16 lg:mb-24 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
            <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
            Study kit
            <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
          </span>
          <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-6">
            Everything in
            <br />
            one study kit.
          </h2>
          <p className="text-xl text-muted-foreground">
            Seven interactive modules and calm focus tools built to work together effortlessly.
          </p>
        </div>
      </div>

      {/* Top row marquee */}
      <div className="w-full overflow-hidden opt-marquee-band mb-6">
        <div className="flex opt-marquee">
          {[0, 1].map((setIndex) => (
            <div
              key={setIndex}
              className={`flex gap-6 pr-6 shrink-0 ${setIndex === 1 ? 'opt-marquee-dup' : ''}`}
              aria-hidden={setIndex === 1}
            >
              {STUDY_KIT_CHIPS.map((item) => (
                <button
                  key={`${item.name}-${setIndex}`}
                  type="button"
                  tabIndex={setIndex === 1 ? -1 : 0}
                  onClick={() => onNavigate('study', item.section)}
                  className="shrink-0 text-left px-8 py-6 border border-foreground/10 hover:border-foreground/30 hover:bg-foreground/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <div className="text-lg font-medium text-foreground">{item.name}</div>
                  <div className="text-sm text-muted-foreground">{item.category}</div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom reverse marquee */}
      <div className="w-full overflow-hidden opt-marquee-band">
        <div className="flex opt-marquee-reverse">
          {[0, 1].map((setIndex) => (
            <div
              key={setIndex}
              className={`flex gap-6 pr-6 shrink-0 ${setIndex === 1 ? 'opt-marquee-dup' : ''}`}
              aria-hidden={setIndex === 1}
            >
              {[...STUDY_KIT_CHIPS].reverse().map((item) => (
                <button
                  key={`${item.name}-rev-${setIndex}`}
                  type="button"
                  tabIndex={setIndex === 1 ? -1 : 0}
                  onClick={() => onNavigate('study', item.section)}
                  className="shrink-0 text-left px-8 py-6 border border-foreground/10 hover:border-foreground/30 hover:bg-foreground/[0.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <div className="text-lg font-medium text-foreground">{item.name}</div>
                  <div className="text-sm text-muted-foreground">{item.category}</div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
