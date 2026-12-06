import { useEffect, useRef, useState } from 'react';

const STEPS = [
  {
    number: 'I',
    title: 'Add your subjects',
    description:
      'Enter your courses, exam dates, and current confidence levels in under a minute.',
    code: `// Sample setup
import { planSemester } from '@inception/core'

planSemester.addSubjects([
  { code: 'CS 301', confidence: 'low' },
  { code: 'MATH 204', confidence: 'medium' },
])`,
  },
  {
    number: 'II',
    title: 'Plan your tasks and week',
    description:
      'Auto-sort assignments by urgency and confidence, and arrange Monday through Sunday blocks.',
    code: `// Sample weekly plan
planSemester.schedule({
  rankBy: ['urgency', 'confidence'],
  blocks: ['Mon 09:00', 'Wed 14:00'],
})`,
  },
  {
    number: 'III',
    title: 'Focus and track progress',
    description:
      'Run timed focus sessions with ambient soundscapes and follow subject readiness every week.',
    code: `// Sample focus session
planSemester.startFocus({
  preset: 'pomodoro-25m',
  soundscape: 'rain',
})

// Session logged cleanly`,
  },
] as const;

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [inView, setInView] = useState(false);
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
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [reducedMotion, inView, tabVisible]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative py-24 lg:py-32 opt-process-band overflow-hidden"
    >
      {/* Subtle diagonal lines pattern */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(
              -45deg,
              transparent,
              transparent 40px,
              currentColor 40px,
              currentColor 41px
            )`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 lg:mb-24">
          <span className="inline-flex items-center gap-3 text-sm font-mono opacity-75 mb-6">
            <span className="w-8 h-px bg-current opacity-45" aria-hidden="true" />
            Process
          </span>
          <h2
            className={`text-4xl lg:text-6xl font-display tracking-tight transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Three steps.
            <br />
            <span className="opacity-70">A calmer semester.</span>
          </h2>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Steps */}
          <div className="space-y-0">
            {STEPS.map((step, index) => {
              const isActive = activeStep === index;
              return (
                <button
                  key={step.number}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveStep(index)}
                  className={`w-full text-left py-8 opt-process-border border-b transition-opacity duration-500 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${
                    isActive ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                  }`}
                >
                  <div className="flex items-start gap-6">
                    <span className="font-display text-3xl opacity-55">{step.number}</span>
                    <div className="flex-1">
                      <h3 className="text-2xl lg:text-3xl font-display mb-3 group-hover:translate-x-2 transition-transform duration-300">
                        {step.title}
                      </h3>
                      <p className="opacity-80 leading-relaxed">{step.description}</p>

                      {isActive && (
                        <div className="mt-4 h-px opt-process-track overflow-hidden">
                          <div className="h-full w-full bg-current opt-step-progress" />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code window */}
          <div className="lg:sticky lg:top-32 self-start min-w-0">
            <div className="opt-process-border border overflow-hidden">
              <div className="px-6 py-4 opt-process-border border-b flex items-center justify-between">
                <div className="flex gap-2" aria-hidden="true">
                  <div className="w-3 h-3 rounded-full bg-current opacity-25" />
                  <div className="w-3 h-3 rounded-full bg-current opacity-25" />
                  <div className="w-3 h-3 rounded-full bg-current opacity-25" />
                </div>
                <span className="text-xs font-mono opacity-75">plan.ts</span>
              </div>

              <div className="p-6 sm:p-8 font-mono text-xs sm:text-sm min-h-[280px] overflow-x-auto">
                <pre className="opacity-90 m-0">
                  {STEPS[activeStep].code.split('\n').map((line, lineIndex) => (
                    <div
                      key={`${activeStep}-${lineIndex}`}
                      className="leading-loose opt-code-line"
                      style={{ animationDelay: `${lineIndex * 70}ms` }}
                    >
                      <span className="opacity-45 select-none w-7 inline-block" aria-hidden="true">
                        {lineIndex + 1}
                      </span>
                      <span className="inline-block">
                        {reducedMotion
                          ? line || ' '
                          : line.split('').map((char, charIndex) => (
                              <span
                                key={`${activeStep}-${lineIndex}-${charIndex}`}
                                className="opt-code-char"
                                style={{ animationDelay: `${lineIndex * 70 + charIndex * 12}ms` }}
                              >
                                {char === ' ' ? '\u00A0' : char}
                              </span>
                            ))}
                      </span>
                    </div>
                  ))}
                </pre>
              </div>

              <div className="px-6 py-4 opt-process-border border-t flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                <span className="text-xs font-mono opacity-75">Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
