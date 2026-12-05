import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type TouchEvent,
} from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { type RouteId, type StudySectionSlug } from '@/content';

interface HeroSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
  ready?: boolean;
}

type DoorFeatureId = 'tasks' | 'timetable' | 'notes' | 'progress';
type DoorDirection = 'left' | 'right' | 'up' | 'center';
type DoorPhase = 'closed' | 'opening' | 'open' | 'closing';

interface DoorFeature {
  id: DoorFeatureId;
  title: string;
  description: string;
  section: StudySectionSlug;
  direction: DoorDirection;
  cornerClass: string;
}

const FEATURES: readonly DoorFeature[] = [
  {
    id: 'tasks',
    title: 'Task List',
    description: 'Ranked assignments weighted by deadline and confidence.',
    section: 'tasks',
    direction: 'left',
    cornerClass: 'is-tl',
  },
  {
    id: 'timetable',
    title: 'Weekly Timetable',
    description: 'Connected study blocks across Monday through Sunday.',
    section: 'timetable',
    direction: 'right',
    cornerClass: 'is-tr',
  },
  {
    id: 'notes',
    title: 'Stacked Notes',
    description: 'Active recall decks and quick formulas ready to flip.',
    section: 'flashcards',
    direction: 'up',
    cornerClass: 'is-bl',
  },
  {
    id: 'progress',
    title: 'Focus Progress',
    description: 'Cumulative focus curve, streak momentum, and readiness.',
    section: 'progress',
    direction: 'center',
    cornerClass: 'is-br',
  },
] as const;

const RANKED_PREVIEW_TASKS = [
  { title: 'OS Virtual Memory', badge: 'High', score: 94, done: true },
  { title: 'Linear Algebra #4', badge: 'High', score: 88, done: false },
  { title: 'Cellular Biology', badge: 'Med', score: 76, done: false },
] as const;

const TIMETABLE_PREVIEW_BLOCKS = [
  { day: 'Mon', time: '09:00 AM', subject: 'OS 301', label: 'Virtual memory lab' },
  { day: 'Wed', time: '02:00 PM', subject: 'MATH 204', label: 'Eigenvalues drill' },
  { day: 'Thu', time: '04:00 PM', subject: 'BIO 112', label: 'Cell signaling notes' },
] as const;

const DOOR_CLOSE_MS = 400;
const DOOR_OPEN_MS = 800;

/**
 * Full-bleed "Doors" feature stage for the Inception landing page:
 * - Soft static gradient + faint grid background (zero moving background clutter)
 * - Four directional glass doors revealing 16px+ mini-UI cards matching site style
 * - Directional choreography (400ms close -> switch -> 800ms directional open + 60ms stagger)
 * - Clickable corner tabs (scrollable pill row on <=768px), keyboard arrows, touch swipe,
 *   ~6s auto-advance (paused on hover, focus, touch, hidden tab, or reduced motion)
 */
export function HeroSection({ onNavigate, ready = true }: HeroSectionProps) {
  const stageRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const touchOriginRef = useRef<{ x: number; y: number } | null>(null);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [doorPhase, setDoorPhase] = useState<DoorPhase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'open'
      : 'closed'
  );

  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  const clearChoreographyTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Watch reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        clearChoreographyTimers();
        setDoorPhase('open');
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [clearChoreographyTimers]);

  // Initial reveal open choreography
  useEffect(() => {
    if (!ready || reducedMotion) {
      setDoorPhase('open');
      return;
    }
    setDoorPhase('closed');
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setDoorPhase('opening');
        openTimerRef.current = window.setTimeout(() => {
          setDoorPhase('open');
        }, DOOR_OPEN_MS);
      });
    });
    return clearChoreographyTimers;
  }, [ready, reducedMotion, clearChoreographyTimers]);

  // Pause auto-advance when stage is offscreen or tab is hidden
  useEffect(() => {
    const el = stageRef.current;
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    let io: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => setIsInView(entry.isIntersecting),
        { threshold: 0.1 }
      );
      io.observe(el);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      io?.disconnect();
    };
  }, []);

  const switchToFeature = useCallback(
    (nextIdx: number) => {
      const normalized = ((nextIdx % FEATURES.length) + FEATURES.length) % FEATURES.length;
      setSelectedIdx(normalized);

      if (normalized === displayedIdx) {
        if (doorPhase === 'closing') {
          clearChoreographyTimers();
          setDoorPhase('opening');
          openTimerRef.current = window.setTimeout(() => setDoorPhase('open'), DOOR_OPEN_MS);
        }
        return;
      }

      clearChoreographyTimers();

      if (reducedMotion) {
        setDisplayedIdx(normalized);
        setDoorPhase('open');
        return;
      }

      // Close active door (~400ms), swap feature, then open new door (~800ms)
      setDoorPhase('closing');
      closeTimerRef.current = window.setTimeout(() => {
        setDisplayedIdx(normalized);
        setDoorPhase('closed');
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = window.requestAnimationFrame(() => {
            setDoorPhase('opening');
            openTimerRef.current = window.setTimeout(() => {
              setDoorPhase('open');
            }, DOOR_OPEN_MS);
          });
        });
      }, DOOR_CLOSE_MS);
    },
    [displayedIdx, doorPhase, reducedMotion, clearChoreographyTimers]
  );

  // Auto-advance every ~6s (paused on hover, focus, touch, offscreen, hidden tab, or reduced motion)
  useEffect(() => {
    if (
      !ready ||
      reducedMotion ||
      hoverPaused ||
      focusPaused ||
      touchPaused ||
      !isInView ||
      !isTabVisible
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      switchToFeature(selectedIdx + 1);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [
    ready,
    reducedMotion,
    hoverPaused,
    focusPaused,
    touchPaused,
    isInView,
    isTabVisible,
    selectedIdx,
    switchToFeature,
  ]);

  const handleTabKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
      let targetIdx: number | null = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        targetIdx = (idx + 1) % FEATURES.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        targetIdx = (idx - 1 + FEATURES.length) % FEATURES.length;
      } else if (e.key === 'Home') {
        targetIdx = 0;
      } else if (e.key === 'End') {
        targetIdx = FEATURES.length - 1;
      }
      if (targetIdx === null) return;
      e.preventDefault();
      switchToFeature(targetIdx);
      tabRefs.current[targetIdx]?.focus();
    },
    [switchToFeature]
  );

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setTouchPaused(true);
    if (e.touches.length !== 1) return;
    touchOriginRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchOriginRef.current;
    touchOriginRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      switchToFeature(selectedIdx + (dx < 0 ? 1 : -1));
    }
  };

  const selectedFeature = FEATURES[selectedIdx] ?? FEATURES[0];
  const displayedFeature = FEATURES[displayedIdx] ?? FEATURES[0];
  const isDoorMoving = doorPhase === 'opening' || doorPhase === 'closing';
  const isDoorOpen = doorPhase === 'opening' || doorPhase === 'open';

  const renderPreviewContent = (feature: DoorFeature) => {
    if (feature.id === 'tasks') {
      return (
        <div className="doors-preview-grid">
          <div className="doors-preview-meta" style={{ '--stagger': 1 } as CSSProperties}>
            <span>Priority queue</span>
            <span>4 active</span>
          </div>
          <div className="doors-task-list">
            {RANKED_PREVIEW_TASKS.map((item, i) => (
              <div
                key={item.title}
                className={`doors-task-row ${item.done ? 'is-done' : ''}`}
                style={{ '--stagger': i + 2 } as CSSProperties}
              >
                <div className="doors-task-left">
                  <span className={`doors-task-check ${item.done ? 'is-checked' : ''}`}>
                    {item.done && <Check size={14} strokeWidth={2.4} aria-hidden="true" />}
                  </span>
                  <span className="doors-task-name">{item.title}</span>
                </div>
                <div className="doors-task-right">
                  <span className="doors-priority-badge">{item.badge}</span>
                  <span className="doors-task-score">{item.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (feature.id === 'timetable') {
      return (
        <div className="doors-preview-grid">
          <div className="doors-preview-meta" style={{ '--stagger': 1 } as CSSProperties}>
            <span>Weekly blocks</span>
            <span>Mon – Sun</span>
          </div>
          <div className="doors-timetable-grid">
            {TIMETABLE_PREVIEW_BLOCKS.map((slot, i) => (
              <div
                key={`${slot.day}-${slot.time}`}
                className="doors-timetable-card"
                style={{ '--stagger': i + 2 } as CSSProperties}
              >
                <div className="doors-timetable-card-top">
                  <span className="doors-timetable-day">{slot.day}</span>
                  <span className="doors-timetable-time">{slot.time}</span>
                </div>
                <strong className="doors-timetable-subject">{slot.subject}</strong>
                <span className="doors-timetable-label">{slot.label}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (feature.id === 'notes') {
      return (
        <div className="doors-flashcards-stack" style={{ '--stagger': 1 } as CSSProperties}>
          <div className="doors-stack-layer is-back" aria-hidden="true" />
          <div className="doors-stack-layer is-mid" aria-hidden="true" />
          <div className="doors-flashcard-front">
            <div className="doors-preview-meta" style={{ '--stagger': 2 } as CSSProperties}>
              <span>CS 301 · Active Recall</span>
              <span className="doors-priority-badge">Mastered</span>
            </div>
            <div className="doors-flashcard-q" style={{ '--stagger': 3 } as CSSProperties}>
              Paging vs Segmentation
            </div>
            <p className="doors-flashcard-a" style={{ '--stagger': 4 } as CSSProperties}>
              Fixed page frames prevent external fragmentation while the TLB caches translations.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="doors-preview-grid">
        <div className="doors-progress-head" style={{ '--stagger': 1 } as CSSProperties}>
          <div>
            <span className="doors-progress-kicker">Exam readiness</span>
            <strong className="doors-progress-percent">78%</strong>
          </div>
          <span className="doors-progress-hours">14h focused</span>
        </div>

        <svg
          className="doors-focus-curve"
          style={{ '--stagger': 2 } as CSSProperties}
          viewBox="0 0 360 96"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="doors-curve-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 10 82 C 84 78, 128 56, 184 44 C 242 32, 290 18, 350 12 L 350 96 L 10 96 Z"
            fill="url(#doors-curve-wash)"
          />
          <path
            d="M 10 82 C 84 78, 128 56, 184 44 C 242 32, 290 18, 350 12"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="10" cy="82" r="4" fill="currentColor" />
          <circle cx="128" cy="58" r="4" fill="currentColor" />
          <circle cx="242" cy="32" r="4" fill="currentColor" />
          <circle cx="350" cy="12" r="5.5" fill="currentColor" />
        </svg>

        <div className="doors-progress-bar-wrap" style={{ '--stagger': 3 } as CSSProperties}>
          <div className="doors-progress-bar-track" aria-hidden="true">
            <div className="doors-progress-bar-fill" style={{ width: '78%' }} />
          </div>
          <div className="doors-progress-milestones">
            <span>25m</span>
            <span>50m</span>
            <span>75m</span>
            <span>Goal · 78%</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={stageRef}
      className="doors-stage"
      aria-label="Inception interactive feature showcase"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setFocusPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <h1 className="sr-only">Inception study planner interactive doors showcase</h1>

      <div className="doors-static-grid-bg" aria-hidden="true" />

      {/* Four clickable corner tabs on desktop; horizontal scrollable pill row on <=768px */}
      <div className="doors-tablist" role="tablist" aria-label="Study workspace features">
        {FEATURES.map((feat, idx) => {
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={feat.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`doors-tab-${feat.id}`}
              aria-selected={isSelected}
              aria-controls="doors-preview-tabpanel"
              tabIndex={isSelected ? 0 : -1}
              className={`doors-corner-tab ${feat.cornerClass} ${isSelected ? 'is-selected' : ''}`}
              onClick={() => switchToFeature(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <span className="doors-tab-dot" aria-hidden="true" />
              <span>{feat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Centered 60-70% Feature Preview behind Directional Glass Doors */}
      <div
        id="doors-preview-tabpanel"
        role="tabpanel"
        aria-labelledby={`doors-tab-${selectedFeature.id}`}
        className={`doors-viewport is-dir-${displayedFeature.direction} is-phase-${doorPhase} ${
          isDoorMoving ? 'is-moving' : ''
        }`}
      >
        <div
          key={displayedFeature.id}
          className={`doors-preview-surface ${isDoorOpen ? 'is-revealed' : ''}`}
        >
          <header className="doors-preview-head" style={{ '--stagger': 0 } as CSSProperties}>
            <h2>{displayedFeature.title}</h2>
            <p>{displayedFeature.description}</p>
          </header>

          {renderPreviewContent(displayedFeature)}
        </div>

        {/* Directional Glass Doors Overlay */}
        <div className="doors-shutter-layer" aria-hidden="true">
          {displayedFeature.direction === 'center' ? (
            <>
              <div className="door-leaf is-split-left" />
              <div className="door-leaf is-split-right" />
            </>
          ) : (
            <div className={`door-leaf is-single is-dir-${displayedFeature.direction}`} />
          )}
        </div>
      </div>

      {/* Bottom centered navigation pill linking directly to real module route */}
      <div className="doors-bottom-bar">
        <button
          type="button"
          className="doors-bottom-pill"
          onClick={() => onNavigate('study', selectedFeature.section)}
        >
          <span>Open {selectedFeature.title}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
