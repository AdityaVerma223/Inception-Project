import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

const WORKFLOW_TABS = [
  {
    label: 'Sign up',
    code: `// Sample step 1: sign in
await inception.auth.signUp({
  email: 'student@campus.edu',
  redirectTo: '#study',
})`,
  },
  {
    label: 'Add subjects',
    code: `// Sample step 2: syllabus setup
inception.subjects.add({
  code: 'CS 301',
  name: 'Operating Systems',
  confidence: 'low',
})`,
  },
  {
    label: 'Start focus',
    code: `// Sample step 3: timed sprint
inception.focus.start({
  preset: 'pomodoro',
  minutes: 25,
  soundscape: 'rain',
})`,
  },
] as const;

const STUDENT_HIGHLIGHTS = [
  {
    title: 'Priority weighting',
    description: 'Combines urgency, importance, and subject confidence.',
  },
  {
    title: 'Built-in Web Audio',
    description: 'Six focus soundscapes generated with no external files.',
  },
  {
    title: 'Responsive layout',
    description: 'Works cleanly across 390px mobile, tablet, and desktop.',
  },
  {
    title: 'Command search',
    description: 'Jump to modules or start tracks fast with Cmd/Ctrl + K.',
  },
] as const;

export function DevelopersSection() {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const sectionRef = useRef<HTMLElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const handleCopy = () => {
    try {
      void navigator.clipboard?.writeText(WORKFLOW_TABS[activeTab].code);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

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
        { threshold: 0.1 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      mq?.removeEventListener('change', onMotion);
      observer?.disconnect();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleHowItWorksClick = () => {
    document
      .getElementById('process')
      ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section id="student-craft" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
          {/* Left: Content */}
          <div
            className={`transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
              For students
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">
              Built by a student.
              <br />
              <span className="text-muted-foreground">For students.</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
              Structured around overlapping coursework, low-confidence revision topics, and focused
              daily study sprints instead of cluttered calendars.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {STUDENT_HIGHLIGHTS.map((item, index) => (
                <div
                  key={item.title}
                  className={`transition-all duration-500 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                  style={{ transitionDelay: `${index * 50 + 200}ms` }}
                >
                  <h3 className="font-medium mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive 3-Tab Snippet */}
          <div
            className={`lg:sticky lg:top-32 min-w-0 transition-all duration-700 delay-200 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
            }`}
          >
            <div className="border border-foreground/10">
              <div
                className="flex items-center border-b border-foreground/10 overflow-x-auto"
                role="tablist"
                aria-label="Getting started workflow steps"
              >
                {WORKFLOW_TABS.map((tab, idx) => (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === idx}
                    onClick={() => setActiveTab(idx)}
                    className={`px-4 sm:px-6 py-4 text-sm font-mono whitespace-nowrap transition-colors relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground ${
                      activeTab === idx
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                    {activeTab === idx && (
                      <span className="absolute bottom-0 left-0 right-0 h-px bg-foreground" />
                    )}
                  </button>
                ))}
                <div className="flex-1" />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-4 text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
                  aria-label="Copy example snippet"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="p-6 sm:p-8 font-mono text-xs sm:text-sm bg-foreground/[0.01] min-h-[220px] overflow-x-auto">
                <pre className="text-foreground/85 m-0">
                  {WORKFLOW_TABS[activeTab].code.split('\n').map((line, lineIndex) => (
                    <div
                      key={`${activeTab}-${lineIndex}`}
                      className="leading-loose opt-code-line"
                      style={{ animationDelay: `${lineIndex * 70}ms` }}
                    >
                      <span className="inline-block">
                        {reducedMotion
                          ? line || ' '
                          : line.split('').map((char, charIndex) => (
                              <span
                                key={`${activeTab}-${lineIndex}-${charIndex}`}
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
            </div>

            <div className="mt-6 flex items-center gap-6 text-sm">
              <a
                href="#process"
                onClick={(e) => {
                  e.preventDefault();
                  handleHowItWorksClick();
                }}
                className="text-foreground hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                How it works
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
