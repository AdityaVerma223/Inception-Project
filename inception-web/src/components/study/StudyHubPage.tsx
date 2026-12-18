import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Headphones,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { CONTENT, type StudySectionSlug } from '@/content';
import {
  computePriorityScore,
  formatFocusDuration,
  type ConfidenceLevel,
  type ImportanceLevel,
  type StudySubject,
  type TimetableSlot,
} from '@/lib/study-store';
import { useStudyRuntime } from '@/lib/study-context';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { focusAudio, type FocusTrackId } from '@/lib/focus-audio';
import { LiquidGlassOrb } from '@/components/liquid-glass-orb';
import {
  SoapBubbleButton,
  SoapBubbleIconButton,
  SoapBubbleMaterial,
  SoapBubbleMenu,
  SoapBubbleSurface,
} from '@/components/soap-bubble';
import { FanGallery } from '@/components/fan-gallery';
import { FluidTyping } from '@/components/fluid-typing';
import { LiquidGlassBookPreview } from './LiquidGlassBookPreview';
import { SlidingPillTabs } from './SlidingPillTabs';

const LIGHT_PROGRESS_BUBBLE = {
  bevel: 4,
  oilEdge: 6,
  oilEdgeFade: 2.0,
  clearCenter: 0.76,
  iridescence: 0.75,
  oilOpacity: 0.55,
  oilCoverage: 0.75,
  dispersion: 0.35,
  reflectivity: 1.05,
  mirage: 0.55,
  refraction: 0.08,
} as const;

const LIGHT_TASKS_BUBBLE = {
  glass: 0.95,
  iridescence: 0.5,
  filmScale: 4.85,
  oilOpacity: 1,
  oilCoverage: 0.73,
  oilEdge: 18,
  oilEdgeFade: 2.33,
  clearCenter: 0.57,
  thickness: 480,
  drainage: 0.35,
  swirl: 0.5,
  reflectivity: 1.3,
  refraction: 0.15,
  dispersion: 1,
  bevel: 14,
  windowLight: true,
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
  bottomShade: true,
  bottomShadeColor: '#ffffff',
} as const;

const DARK_TASKS_BUBBLE = {
  glass: 0.95,
  iridescence: 2,
  filmScale: 4.85,
  oilOpacity: 1,
  oilCoverage: 1,
  oilEdge: 18,
  oilEdgeFade: 1,
  clearCenter: 0.73,
  thickness: 480,
  drainage: 0.35,
  swirl: 0.5,
  reflectivity: 1.3,
  refraction: 0.15,
  dispersion: 1,
  bevel: 14,
} as const;

interface StudyHubPageProps {
  activeSection: StudySectionSlug;
  searchQuery: string;
  onSelectSection: (section: StudySectionSlug) => void;
  onSearchChange: (q: string) => void;
}

export function StudyHubPage({
  activeSection,
  searchQuery,
  onSelectSection,
  onSearchChange,
}: StudyHubPageProps) {
  const {
    store,
    presetId,
    focusMinutes,
    focusSecondsLeft,
    focusRunning,
    activeFocusTaskId,
    orbState,
    setPreset,
    adjustMinutes,
    toggleTimer,
    resetTimer,
    completeNow,
    startTaskFocus,
    track,
    audioPlaying,
    volume,
    autoPlayWithTimer,
    selectTrack,
    toggleAudio,
    setVolume,
    setAutoPlayWithTimer,
    notify,
    requestSubjectUndo,
  } = useStudyRuntime();

  const {
    state,
    addSubject,
    cycleSubjectConfidence,
    removeSubject,
    addTask,
    toggleTask,
    cycleTaskImportance,
    removeTask,
    addTimetableSlot,
    removeTimetableSlot,
    addFlashcard,
    toggleFlashcardMastery,
    removeFlashcard,
    setQuickNotes,
  } = store;

  const { user, isDemo } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showInlineSearch, setShowInlineSearch] = useState(false);

  // Interactive Filters inside Workspace modules
  const [taskFilter, setTaskFilter] = useState<'all' | 'active' | 'done' | 'high'>('all');
  const [timetableDayFilter, setTimetableDayFilter] = useState<'All' | TimetableSlot['day']>('All');
  const [timetableCalendarOpen, setTimetableCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarIso, setSelectedCalendarIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [pendingDeleteSubject, setPendingDeleteSubject] = useState<StudySubject | null>(null);
  const subjectGuideKey = `inception-subject-guide-seen:${user?.id ?? 'guest'}`;
  const [showSubjectGuide, setShowSubjectGuide] = useState(false);
  const [subjectGuideStep, setSubjectGuideStep] = useState<1 | 2 | 3>(1);
  const subjectGuideShownRef = useRef(false);
  const checkedGuideKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (checkedGuideKeyRef.current === subjectGuideKey) return;
    checkedGuideKeyRef.current = subjectGuideKey;
    const metadataSeen = Boolean(
      (user?.user_metadata as { subject_guide_seen?: boolean } | undefined)?.subject_guide_seen,
    );
    let localSeen = false;
    try {
      localSeen = localStorage.getItem(subjectGuideKey) === '1';
    } catch {}
    if (!metadataSeen && !localSeen) {
      setShowSubjectGuide(true);
      setSubjectGuideStep(1);
    } else {
      setShowSubjectGuide(false);
    }
  }, [subjectGuideKey, user]);

  const markSubjectGuideSeen = () => {
    try {
      localStorage.setItem(subjectGuideKey, '1');
    } catch {}
    if (user && !isDemo && supabase) {
      void supabase.auth.updateUser({ data: { subject_guide_seen: true } }).catch(() => undefined);
    }
  };

  const dismissSubjectGuide = () => {
    setShowSubjectGuide(false);
    markSubjectGuideSeen();
  };

  useEffect(() => {
    if (!pendingDeleteSubject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPendingDeleteSubject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDeleteSubject]);

  // Timetable open/close & origin tracking
  const mainColRef = useRef<HTMLElement | null>(null);
  const tasksPageRef = useRef<HTMLDivElement | null>(null);
  const lightBackdropRef = useRef<HTMLCanvasElement | null>(null);
  const darkBackdropRef = useRef<HTMLCanvasElement | null>(null);
  const taskTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const timetableTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [renderedSection, setRenderedSection] = useState<StudySectionSlug>(activeSection);

  useEffect(() => {
    if (renderedSection === 'subjects' && showSubjectGuide) {
      subjectGuideShownRef.current = true;
      markSubjectGuideSeen();
      return;
    }
    if (renderedSection !== 'subjects' && subjectGuideShownRef.current) {
      subjectGuideShownRef.current = false;
      setShowSubjectGuide(false);
    }
  }, [renderedSection, showSubjectGuide]);
  const [timetablePhase, setTimetablePhase] = useState<'opening' | 'open' | 'closing'>(() =>
    activeSection === 'timetable' ? 'opening' : 'open',
  );
  const [timetableOrigin, setTimetableOrigin] = useState('50% 0%');

  // Task add pop-in & delete/complete 200ms exit tracking
  const prevTaskIdsRef = useRef<Set<string> | null>(null);
  const pendingAddRef = useRef(false);
  const [sessionAddedIds, setSessionAddedIds] = useState<Record<string, true>>({});
  const [exitingTaskIds, setExitingTaskIds] = useState<Record<string, true>>({});
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    const t = document.documentElement.getAttribute('data-theme');
    return t === 'dark' || (t !== 'light' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  });

  useLayoutEffect(() => {
    if (
      renderedSection !== 'tasks' &&
      renderedSection !== 'timetable' &&
      renderedSection !== 'subjects' &&
      renderedSection !== 'flashcards'
    ) {
      return;
    }
    const paintSolid = (canvas: HTMLCanvasElement | null, color: string) => {
      if (!canvas) return;
      if (canvas.width !== 64) canvas.width = 64;
      if (canvas.height !== 64) canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 64, 64);
    };
    paintSolid(lightBackdropRef.current, '#ffffff');
    paintSolid(darkBackdropRef.current, '#000000');
  }, [renderedSection, isDarkTheme]);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    const sync = () => {
      const t = document.documentElement.getAttribute('data-theme');
      setIsDarkTheme(t === 'dark' || (t !== 'light' && Boolean(query?.matches)));
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    query?.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      query?.removeEventListener('change', sync);
    };
  }, []);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const selectSectionWithOrigin = (slug: StudySectionSlug, triggerEl?: HTMLElement | null) => {
    if (slug === 'timetable' && triggerEl && mainColRef.current) {
      const colRect = mainColRef.current.getBoundingClientRect();
      const trigRect = triggerEl.getBoundingClientRect();
      const ox = Math.round(trigRect.left + trigRect.width / 2 - colRect.left);
      const oy = Math.max(0, Math.min(360, Math.round(trigRect.top + trigRect.height / 2 - colRect.top)));
      setTimetableOrigin(`${ox}px ${oy}px`);
    } else if (slug === 'timetable' && !triggerEl) {
      setTimetableOrigin('50% 0%');
    }
    onSelectSection(slug);
  };

  useEffect(() => {
    let timer: number | undefined;
    if (activeSection === 'timetable') {
      setRenderedSection('timetable');
      if (prefersReducedMotion()) {
        setTimetablePhase('open');
      } else {
        setTimetablePhase('opening');
        timer = window.setTimeout(() => setTimetablePhase('open'), 760);
      }
    } else if (renderedSection === 'timetable') {
      if (prefersReducedMotion()) {
        setRenderedSection(activeSection);
        setTimetablePhase('open');
      } else {
        setTimetablePhase('closing');
        timer = window.setTimeout(() => {
          setRenderedSection(activeSection);
          setTimetablePhase('open');
        }, 190);
      }
    } else {
      setRenderedSection(activeSection);
    }
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [activeSection, renderedSection]);

  const newlyAddedTaskId = useMemo(() => {
    if (!pendingAddRef.current || !prevTaskIdsRef.current) return null;
    return state.tasks.find((t) => !prevTaskIdsRef.current!.has(t.id))?.id ?? null;
  }, [state.tasks]);

  useEffect(() => {
    const currentIds = new Set(state.tasks.map((t) => t.id));
    if (prevTaskIdsRef.current === null) {
      prevTaskIdsRef.current = currentIds;
      return;
    }
    const addedIds = state.tasks.filter((t) => !prevTaskIdsRef.current!.has(t.id)).map((t) => t.id);
    prevTaskIdsRef.current = currentIds;
    if (pendingAddRef.current && addedIds.length > 0) {
      pendingAddRef.current = false;
      setSessionAddedIds((prev) => {
        const next = { ...prev };
        for (const id of addedIds) next[id] = true;
        return next;
      });
    } else {
      pendingAddRef.current = false;
    }
  }, [state.tasks]);

  const handleAnimatedDeleteTask = (taskId: string) => {
    if (exitingTaskIds[taskId]) return;
    if (prefersReducedMotion()) {
      removeTask(taskId);
      return;
    }
    setExitingTaskIds((prev) => ({ ...prev, [taskId]: true }));
    window.setTimeout(() => {
      removeTask(taskId);
      setExitingTaskIds((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    }, 200);
  };

  const handleAnimatedToggleTask = (taskId: string, currentlyCompleted: boolean, title: string) => {
    if (exitingTaskIds[taskId]) return;
    const removesFromView =
      ((taskFilter === 'active' || taskFilter === 'high') && !currentlyCompleted) ||
      (taskFilter === 'done' && currentlyCompleted);

    if (!removesFromView || prefersReducedMotion()) {
      toggleTask(taskId);
      if (!currentlyCompleted) notify(`Completed "${title}"`);
      return;
    }

    setExitingTaskIds((prev) => ({ ...prev, [taskId]: true }));
    window.setTimeout(() => {
      toggleTask(taskId);
      if (!currentlyCompleted) notify(`Completed "${title}"`);
      setExitingTaskIds((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    }, 200);
  };

  // Form states
  const [subCode, setSubCode] = useState('PHYS 105');
  const [subName, setSubName] = useState('');
  const [subConf, setSubConf] = useState<ConfidenceLevel>('medium');
  const [subExam, setSubExam] = useState('2026-12-18');
  const [subColor, setSubColor] = useState('#171717');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubId, setTaskSubId] = useState(state.subjects[0]?.id ?? '');
  const [taskDue, setTaskDue] = useState('2026-12-02');
  const [taskImp, setTaskImp] = useState<ImportanceLevel>('high');
  const [taskEst, setTaskEst] = useState(45);

  const [slotDay, setSlotDay] = useState<TimetableSlot['day']>('Mon');
  const [slotTime, setSlotTime] = useState('16:00');
  const [slotTitle, setSlotTitle] = useState('');
  const [slotSubId, setSlotSubId] = useState(state.subjects[0]?.id ?? '');

  const [cardSubId, setCardSubId] = useState(state.subjects[0]?.id ?? '');
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');

  const rankedTasks = useMemo(() => {
    return [...state.tasks]
      .map((t) => {
        const sub = state.subjects.find((s) => s.id === t.subjectId);
        return { task: t, subject: sub, score: computePriorityScore(t, sub) };
      })
      .sort((a, b) => Number(a.task.completed) - Number(b.task.completed) || b.score - a.score);
  }, [state.tasks, state.subjects]);

  const visibleTasks = useMemo(() => {
    return rankedTasks.filter(({ task }) => {
      if (taskFilter === 'active') return !task.completed;
      if (taskFilter === 'done') return task.completed;
      if (taskFilter === 'high') return !task.completed && task.importance === 'high';
      return true;
    });
  }, [rankedTasks, taskFilter]);

  const filteredItems = useMemo(() => {
    return CONTENT.studyHub.items.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchQuery]);

  const spotlightItems = filteredItems.filter((i) => i.latest);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderCardVisual = (type: (typeof CONTENT.studyHub.items)[number]['previewType']) => {
    switch (type) {
      case 'focus-orb':
        return (
          <div style={{ width: 120, height: 120 }}>
            <LiquidGlassOrb
              state={audioPlaying || focusRunning ? 'thinking' : 'idle'}
              thinkingAnimation="ripples"
              preset="monochrome"
              getAudioLevel={() => focusAudio.getAudioLevel()}
              animateEntrance={false}
            />
          </div>
        );
      case 'soundscapes':
        return (
          <div className="study-soundscapes-preview">
            <img
              src={CONTENT.hero.placeholders.soundscapesAmbient}
              alt=""
              aria-hidden="true"
              className="study-soundscapes-bg"
              draggable={false}
            />
            <div className="study-soundscapes-scrim" aria-hidden="true" />
            <div className="study-soundscapes-foreground">
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 42 }}>
                {[18, 34, 24, 40, 28, 36, 20].map((h, i) => (
                  <span
                    key={i}
                    style={{
                      width: 5,
                      height: h,
                      borderRadius: 999,
                      background: 'var(--theme-ink)',
                      opacity: audioPlaying ? 0.95 : 0.62,
                      transition: 'height 0.3s ease, opacity 0.3s ease',
                    }}
                  />
                ))}
              </div>
              <span className="study-soundscapes-pill">
                {audioPlaying ? 'Audio active' : `${CONTENT.focusModes.tracks.length} Ambient Tracks`}
              </span>
            </div>
          </div>
        );
      case 'subjects':
        return (
          <LiquidGlassBookPreview alt="Subjects liquid glass book preview" />
        );
      case 'tasks':
        return (
          <div className="study-tasks-preview">
            <div className="study-tasks-preview-head">
              <span>Priority Queue</span>
              <span>Top Ranked</span>
            </div>
            {rankedTasks.slice(0, 3).map((row) => (
              <div key={row.task.id} className="study-tasks-preview-row">
                <div className="study-tasks-preview-top">
                  <span className="study-tasks-preview-title">
                    <span
                      className={`study-tasks-preview-dot ${row.task.importance === 'high' ? 'is-high' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{row.task.title}</span>
                  </span>
                  <span className="study-tasks-preview-score">{row.score}</span>
                </div>
                <div className="study-tasks-preview-bar" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, Math.max(18, row.score))}%` }} />
                </div>
              </div>
            ))}
          </div>
        );
      case 'timetable':
        return (
          <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}>
            <FanGallery
              items={CONTENT.hero.placeholders.depthCards.slice(0, 3).map((src, i) => ({
                src,
                alt: `Timetable slot ${i + 1}`,
              }))}
            />
          </div>
        );
      case 'flashcards':
        return (
          <div style={{ width: '78%', padding: 16, borderRadius: 14, border: '1px solid var(--theme-border)', background: 'var(--theme-background)', fontSize: 12, lineHeight: 1.5 }}>
            <span style={{ fontSize: 10, opacity: 0.55, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Active Recall</span>
            <p style={{ margin: '6px 0 0', fontWeight: 550 }}>{state.flashcards[0]?.front ?? 'Tap to review decks'}</p>
          </div>
        );
      case 'progress':
      default:
        return (
          <div style={{ width: '100%', height: '100%' }}>
            <FluidTyping
              text={[`${state.completedSessions} sessions`, `${formatFocusDuration(state.focusMinutesLogged)} focused`]}
              height="100%"
              borderRadius={0}
              theme="auto"
            />
          </div>
        );
    }
  };

  const activeTrackMeta = CONTENT.focusModes.tracks.find((t) => t.id === track);
  const activeTaskObj = state.tasks.find((t) => t.id === activeFocusTaskId);

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const dayNames: TimetableSlot['day'][] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return Array.from({ length: totalCells }, (_, idx) => {
      const cellDate = new Date(year, month, 1 - startOffset + idx);
      const y = cellDate.getFullYear();
      const m = String(cellDate.getMonth() + 1).padStart(2, '0');
      const d = String(cellDate.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${d}`;
      const weekday = dayNames[cellDate.getDay()];
      return {
        iso,
        dayNum: cellDate.getDate(),
        inMonth: cellDate.getMonth() === month,
        weekday,
        slots: state.timetable.filter((s) => s.day === weekday),
        exams: state.subjects.filter((s) => s.examDate === iso),
        tasksDue: state.tasks.filter((t) => !t.completed && t.dueDate === iso),
      };
    });
  }, [calendarMonth, state.timetable, state.subjects, state.tasks]);

  return (
    <div className="components-layout-grid">
      {/* LEFT SIDEBAR */}
      <aside className="components-left-sidebar" aria-label="Study sections">
        <p className="components-sidebar-label">{CONTENT.studyHub.sidebarIntroTitle}</p>
        <button
          type="button"
          className={`components-sidebar-link ${activeSection === 'overview' ? 'is-active' : ''}`}
          onClick={() => onSelectSection('overview')}
        >
          {CONTENT.studyHub.sidebarIntroItem.label}
        </button>

        <div className="components-sidebar-catalog">
          <p className="components-sidebar-label">{CONTENT.studyHub.sidebarSectionsLabel}</p>
          {CONTENT.studyHub.sidebarGroups.map((group) => (
            <div key={group.label} className="components-sidebar-category">
              <div className="components-sidebar-category-label">
                <span>{group.label}</span>
                <span className="components-sidebar-category-count">{group.items.length}</span>
              </div>
              {group.items.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  className={`components-sidebar-component-link ${activeSection === item.slug ? 'is-active' : ''}`}
                  onClick={(e) => selectSectionWithOrigin(item.slug, e.currentTarget)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* CENTER MAIN COLUMN */}
      <section ref={mainColRef} className="components-main-column">
        {renderedSection === 'overview' ? (
          <>
            <h1>{CONTENT.studyHub.title}</h1>
            <p className="components-main-description">{CONTENT.studyHub.subtitle}</p>

            <div className="components-filter-toolbar">
              <SlidingPillTabs
                items={CONTENT.studyHub.filterCategories}
                value={selectedCategory}
                onChange={setSelectedCategory}
                ariaLabel="Filter study modules"
              />

              {showInlineSearch && (
                <input
                  type="search"
                  className="components-inline-search-input"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Filter..."
                  aria-label="Filter modules"
                />
              )}

              <button
                type="button"
                className="components-catalog-search-btn"
                aria-label="Toggle module search"
                onClick={() => setShowInlineSearch((s) => !s)}
              >
                <Search size={15} />
              </button>
            </div>

            {spotlightItems.length > 0 && (
              <>
                <h2 id="latest-drops" className="components-section-heading">
                  {CONTENT.studyHub.latestHeading}
                </h2>
                <div className="components-card-grid is-latest">
                  {spotlightItems.map((item) => (
                    <button
                      key={`spot-${item.id}`}
                      type="button"
                      className="components-catalog-card"
                      onClick={(e) => selectSectionWithOrigin(item.id, e.currentTarget)}
                    >
                      <div className="components-card-preview">{renderCardVisual(item.previewType)}</div>
                      <div className="components-card-footer">
                        <div className="components-card-copy">
                          <strong>{item.title}</strong>
                          <span>
                            {item.category} · {item.badge}
                          </span>
                        </div>
                        <span className="components-card-arrow" aria-hidden="true">
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            <h2 id="all-components" className="components-section-heading">
              {CONTENT.studyHub.allHeading}
            </h2>
            <div className="components-card-grid">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="components-catalog-card"
                  onClick={(e) => selectSectionWithOrigin(item.id, e.currentTarget)}
                >
                  <div className="components-card-preview">{renderCardVisual(item.previewType)}</div>
                  <div className="components-card-footer">
                    <div className="components-card-copy">
                      <strong>{item.title}</strong>
                      <span>
                        {item.category} · {item.badge}
                      </span>
                    </div>
                    <span className="components-card-arrow" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div>
            <button
              type="button"
              className="components-sidebar-link"
              style={{ marginBottom: '1rem', gap: '0.45rem' }}
              onClick={() => onSelectSection('overview')}
            >
              <ArrowLeft size={14} />
              <span>All Study Modules</span>
            </button>

            {renderedSection === 'focus-timer' && (
              <div>
                <h1>Focus Timer & Orb</h1>
                <p className="components-main-description">
                  Pick a mode preset, link a study task, and pair it with Focus Soundscapes — the Liquid Glass Orb breathes dynamically to the music.
                </p>

                {/* Focus Mode Presets Bar */}
                <div className="components-filter-toolbar" style={{ marginTop: '1.5rem', flexWrap: 'wrap' }}>
                  <div className="components-filter-bar">
                    {CONTENT.focusModes.presets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="components-filter-button"
                        aria-pressed={presetId === p.id}
                        onClick={() => setPreset(p.id)}
                      >
                        {p.label} ({p.minutes}m)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="standout-viewer-preview" style={{ marginTop: '1.5rem', background: 'var(--components-selection-background)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--theme-ink-muted)' }}>
                      Focus goal: <strong style={{ color: 'var(--theme-ink)' }}>{activeTaskObj?.title ?? 'Open Deep Work'}</strong>
                    </span>
                    <button
                      type="button"
                      className="study-pill-chip"
                      onClick={() => onSelectSection('soundscapes')}
                    >
                      <Headphones size={13} />
                      <span>{audioPlaying ? `Playing: ${activeTrackMeta?.title}` : `Sound: ${activeTrackMeta?.title}`}</span>
                    </button>
                  </div>

                  <div className="study-focus-orb-wrap">
                    <LiquidGlassOrb
                      state={audioPlaying || focusRunning ? 'thinking' : 'idle'}
                      thinkingAnimation="ripples"
                      preset="monochrome"
                      getAudioLevel={() => focusAudio.getAudioLevel()}
                      animateEntrance={false}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: '0.75rem' }}>
                    <button
                      type="button"
                      className="feature-carousel-nav-btn"
                      aria-label="Decrease timer 5 minutes"
                      onClick={() => adjustMinutes(-5)}
                    >
                      <Minus size={14} />
                    </button>
                    <div className="study-focus-timer-digits">
                      {formatTimer(focusSecondsLeft)}
                    </div>
                    <button
                      type="button"
                      className="feature-carousel-nav-btn"
                      aria-label="Increase timer 5 minutes"
                      onClick={() => adjustMinutes(5)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="standout-viewer-states" style={{ marginTop: '1rem' }}>
                    <button
                      type="button"
                      className="dummy-hero-action dummy-hero-action-primary"
                      onClick={toggleTimer}
                    >
                      {focusRunning ? <Pause size={15} /> : <Play size={15} />}
                      <span>{focusRunning ? 'Pause' : `Start ${focusMinutes}m focus`}</span>
                    </button>
                    <button
                      type="button"
                      className="dummy-hero-action dummy-hero-action-secondary"
                      onClick={toggleAudio}
                    >
                      <Headphones size={15} />
                      <span>{audioPlaying ? 'Pause music' : 'Play music'}</span>
                    </button>
                    <button
                      type="button"
                      className="dummy-hero-action dummy-hero-action-secondary"
                      onClick={resetTimer}
                    >
                      <RotateCcw size={15} />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      className="dummy-hero-action dummy-hero-action-secondary"
                      onClick={completeNow}
                    >
                      <Check size={15} />
                      <span>Complete & log</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {renderedSection === 'soundscapes' && (
              <div>
                <h1>Focus Soundscapes</h1>
                <p className="components-main-description">
                  Synthesized zero-distraction study music, rain, 40 Hz Gamma binaural focus, and room ambience — generated natively in Web Audio and reactive with the orb.
                </p>

                <div className="standout-viewer-preview soundscapes-hero-card">
                  <div className="soundscapes-hero-orb">
                    <LiquidGlassOrb
                      state={audioPlaying ? 'thinking' : 'idle'}
                      thinkingAnimation="ripples"
                      preset="monochrome"
                      getAudioLevel={() => focusAudio.getAudioLevel()}
                      animateEntrance={false}
                    />
                  </div>
                  <div className="soundscapes-hero-details">
                    <div>
                      <span style={{ fontSize: 12, color: 'var(--theme-ink-muted)' }}>NOW SELECTED</span>
                      <h2 style={{ margin: '2px 0 0', fontSize: 'clamp(22px, 5vw, 28px)', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600 }}>
                        {activeTrackMeta?.title}
                      </h2>
                      <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--theme-ink-muted)' }}>
                        {activeTrackMeta?.subtitle}
                      </p>
                    </div>

                    <div className="soundscapes-hero-controls">
                      <button
                        type="button"
                        className="dummy-hero-action dummy-hero-action-primary"
                        onClick={toggleAudio}
                      >
                        {audioPlaying ? <Pause size={15} /> : <Play size={15} />}
                        <span>{audioPlaying ? 'Pause audio' : 'Play soundscape'}</span>
                      </button>

                      <label className="soundscapes-volume-control">
                        <Volume2 size={15} />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={volume}
                          aria-label="Soundscape volume"
                          onChange={(e) => setVolume(Number(e.target.value))}
                          className="soundscapes-volume-range"
                        />
                        <span>{Math.round(volume * 100)}%</span>
                      </label>

                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={autoPlayWithTimer}
                          onChange={(e) => setAutoPlayWithTimer(e.target.checked)}
                        />
                        <span>Auto-play with Focus Timer</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="components-card-grid" style={{ marginTop: '1.5rem' }}>
                  {CONTENT.focusModes.tracks.map((tr) => {
                    const isPlaying = track === tr.id && audioPlaying;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => {
                          if (isPlaying) toggleAudio();
                          else selectTrack(tr.id as FocusTrackId, true);
                        }}
                        className="study-interactive-card"
                        style={{
                          borderColor: isPlaying ? 'var(--theme-ink)' : 'var(--theme-border)',
                          background: isPlaying ? 'var(--components-selection-background)' : 'var(--theme-background)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <span className="study-pill-chip">{tr.tag}</span>
                          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                        </div>
                        <strong style={{ fontSize: 18, marginTop: 10 }}>{tr.title}</strong>
                        <span style={{ fontSize: 13, color: 'var(--theme-ink-muted)', marginTop: 4 }}>{tr.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {renderedSection === 'subjects' && (
              <div
                className="tasks-bubble-stage"
                data-theme={isDarkTheme ? 'dark' : 'light'}
              >
                <canvas
                  ref={lightBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <canvas
                  ref={darkBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <SoapBubbleMaterial
                  key={isDarkTheme ? 'subjects-dark' : 'subjects-light'}
                  backdrop={isDarkTheme ? darkBackdropRef : lightBackdropRef}
                  {...(isDarkTheme ? DARK_TASKS_BUBBLE : LIGHT_TASKS_BUBBLE)}
                >
                  <h1>Subject Manager</h1>
                  <p className="components-main-description">
                    Manage courses, click any confidence badge to cycle Low / Medium / High (which dynamically updates Task Priority scores), and track exam dates.
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addSubject(subCode, subName, subConf, subExam, subColor);
                      if (subName.trim()) {
                        notify(`Added course ${subCode}`);
                        if (showSubjectGuide) dismissSubjectGuide();
                      }
                      setSubName('');
                    }}
                    className={`study-form-bar ${showSubjectGuide ? 'has-subject-guide' : ''}`}
                  >
                    {(
                      [
                        {
                          step: 1 as const,
                          anchorClass: 'study-guide-anchor study-guide-anchor--code',
                          hint: 'Name your subject code',
                          subHint: 'e.g. CS 301',
                          control: (
                            <input
                              value={subCode}
                              onChange={(e) => setSubCode(e.target.value)}
                              onFocus={() => showSubjectGuide && setSubjectGuideStep(1)}
                              placeholder="Code (e.g. CS 301)"
                              aria-label="Course code"
                              className={`study-input study-input-code ${showSubjectGuide && subjectGuideStep === 1 ? 'is-guide-target' : ''}`}
                            />
                          ),
                        },
                        {
                          step: 2 as const,
                          anchorClass: 'study-guide-anchor study-guide-anchor--grow',
                          hint: 'Add your subject name',
                          subHint: 'e.g. Operating Systems',
                          control: (
                            <input
                              value={subName}
                              onChange={(e) => setSubName(e.target.value)}
                              onFocus={() => showSubjectGuide && setSubjectGuideStep(2)}
                              placeholder="Subject name..."
                              aria-label="Subject name"
                              className={`study-input study-input-grow ${showSubjectGuide && subjectGuideStep === 2 ? 'is-guide-target' : ''}`}
                            />
                          ),
                        },
                        {
                          step: 3 as const,
                          anchorClass: `study-guide-anchor ${showSubjectGuide && subjectGuideStep === 3 ? 'is-guide-target-wrap' : ''}`,
                          hint: 'Set confidence level',
                          subHint: 'Then click + Add subject',
                          control: (
                            <SoapBubbleMenu
                              triggerLabel="Select confidence"
                              className="tasks-bubble-menu"
                              label={
                                <span className="tasks-menu-label">
                                  <span>
                                    {subConf === 'low'
                                      ? 'Low confidence'
                                      : subConf === 'high'
                                        ? 'High confidence'
                                        : 'Medium confidence'}
                                  </span>
                                  <ChevronDown size={13} aria-hidden="true" />
                                </span>
                              }
                              style={{ fontSize: 12.5 }}
                              items={[
                                {
                                  label: 'Low confidence',
                                  onSelect: () => {
                                    setSubConf('low');
                                    if (showSubjectGuide) dismissSubjectGuide();
                                  },
                                },
                                {
                                  label: 'Medium confidence',
                                  onSelect: () => {
                                    setSubConf('medium');
                                    if (showSubjectGuide) dismissSubjectGuide();
                                  },
                                },
                                {
                                  label: 'High confidence',
                                  onSelect: () => {
                                    setSubConf('high');
                                    if (showSubjectGuide) dismissSubjectGuide();
                                  },
                                },
                              ]}
                            />
                          ),
                        },
                      ]
                    ).map((guide) => {
                      const active = showSubjectGuide && subjectGuideStep === guide.step;
                      return (
                        <div key={guide.step} className={guide.anchorClass}>
                          {guide.control}
                          {active && (
                            <div className="study-guide-tip" role="status" aria-live="polite">
                              <div className="study-guide-tip-head">
                                <span className="study-guide-step">{guide.step}/3</span>
                                <strong>{guide.hint}</strong>
                              </div>
                              <div className="study-guide-tip-foot">
                                <span>{guide.subHint}</span>
                                <div className="study-guide-tip-actions">
                                  {guide.step < 3 ? (
                                    <button
                                      type="button"
                                      className="study-guide-action"
                                      onClick={() => setSubjectGuideStep((guide.step + 1) as 2 | 3)}
                                    >
                                      Next →
                                    </button>
                                  ) : null}
                                  <button
                                    type="button"
                                    className="study-guide-action is-dismiss"
                                    onClick={dismissSubjectGuide}
                                  >
                                    {guide.step < 3 ? 'Skip' : 'Got it'}
                                  </button>
                                </div>
                              </div>
                              <span className="study-guide-arrow" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <input
                      type="date"
                      value={subExam}
                      onChange={(e) => setSubExam(e.target.value)}
                      aria-label="Exam date"
                      className="study-input study-input-date"
                    />
                    <div className="study-swatch-row">
                      {['#171717', '#3b82f6', '#10b981', '#8b5cf6'].map((c) => (
                        <SoapBubbleIconButton
                          key={c}
                          onClick={() => setSubColor(c)}
                          aria-label={`Color ${c}`}
                          aria-pressed={subColor === c}
                          tint={c}
                          opacity={0.92}
                          style={{
                            fontSize: 9,
                            outline: subColor === c ? '2px solid var(--theme-ink)' : undefined,
                            outlineOffset: 2,
                          }}
                        >
                          <span aria-hidden="true" />
                        </SoapBubbleIconButton>
                      ))}
                    </div>
                    <SoapBubbleButton
                      type="submit"
                      className="tasks-add-bubble-btn"
                      tint={isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)'}
                      opacity={0.92}
                      style={{ fontSize: 13.5, color: 'var(--theme-button-ink)' }}
                    >
                      <Plus size={15} />
                      <span>Add subject</span>
                    </SoapBubbleButton>
                  </form>

                  <div className="components-card-grid" style={{ marginTop: '1.5rem' }}>
                    {state.subjects.map((sub) => {
                      const count = state.tasks.filter((t) => t.subjectId === sub.id && !t.completed).length;
                      return (
                        <div key={sub.id} className="study-interactive-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                              <span style={{ width: 8, height: 8, borderRadius: '50%', background: sub.color }} />
                              {sub.code}
                            </span>
                            <SoapBubbleIconButton
                              onClick={() => setPendingDeleteSubject(sub)}
                              aria-label={`Remove ${sub.name}`}
                              className="tasks-bubble-icon-btn"
                              style={{ fontSize: 11, color: 'var(--theme-ink-muted)' }}
                            >
                              <Trash2 size={13} />
                            </SoapBubbleIconButton>
                          </div>
                          <strong style={{ fontSize: 17, marginTop: 6 }}>{sub.name}</strong>
                          <div style={{ fontSize: 12.5, color: 'var(--theme-ink-muted)', marginTop: 4 }}>
                            {count} active tasks · Exam {sub.examDate}
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                            <SoapBubbleButton
                              className="tasks-bubble-chip"
                              style={{ fontSize: 11.5 }}
                              onClick={() => {
                                cycleSubjectConfidence(sub.id);
                                notify(`Updated ${sub.code} confidence`);
                              }}
                            >
                              Confidence: <strong>{sub.confidence}</strong>
                            </SoapBubbleButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {pendingDeleteSubject && (
                    <div
                      className="study-confirm-overlay"
                      role="alertdialog"
                      aria-modal="true"
                      aria-labelledby="study-delete-confirm-msg"
                      onClick={() => setPendingDeleteSubject(null)}
                    >
                      <div
                        className="study-confirm-card"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p id="study-delete-confirm-msg" className="study-confirm-message">
                          Are you sure? All your <strong>{pendingDeleteSubject.name}</strong> subject progress will be deleted.
                        </p>
                        <div className="study-confirm-actions">
                          <SoapBubbleButton
                            className="study-confirm-btn"
                            style={{ fontSize: 13 }}
                            onClick={() => setPendingDeleteSubject(null)}
                          >
                            Cancel
                          </SoapBubbleButton>
                          <SoapBubbleButton
                            className="study-confirm-btn"
                            tint={isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)'}
                            opacity={0.92}
                            style={{ fontSize: 13, color: 'var(--theme-button-ink)' }}
                            onClick={() => {
                              const target = pendingDeleteSubject;
                              setPendingDeleteSubject(null);
                              const snapshot = removeSubject(target.id);
                              if (snapshot) requestSubjectUndo(snapshot);
                            }}
                          >
                            Continue
                          </SoapBubbleButton>
                        </div>
                      </div>
                    </div>
                  )}
                </SoapBubbleMaterial>
              </div>
            )}

            {renderedSection === 'tasks' && (
              <div
                ref={tasksPageRef}
                className="tasks-bubble-stage"
                data-theme={isDarkTheme ? 'dark' : 'light'}
              >
                <canvas
                  ref={lightBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <canvas
                  ref={darkBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <SoapBubbleMaterial
                  key={isDarkTheme ? 'tasks-dark' : 'tasks-light'}
                  backdrop={isDarkTheme ? darkBackdropRef : lightBackdropRef}
                  {...(isDarkTheme ? DARK_TASKS_BUBBLE : LIGHT_TASKS_BUBBLE)}
                >
                  <h1>Academic Tasks</h1>
                  <p className="components-main-description">
                    Automatically sorted by urgency, priority, and subject confidence. Click any priority badge to boost or tap Play to launch a timed focus session immediately.
                  </p>

                  <div className="components-filter-toolbar" style={{ marginTop: '1.5rem' }}>
                    <div
                      className="components-filter-bar tasks-bubble-filter-bar"
                      role="tablist"
                      aria-label="Filter academic tasks"
                    >
                      {(
                        [
                          ['all', 'All'],
                          ['active', 'Active'],
                          ['high', 'High Priority'],
                          ['done', 'Completed'],
                        ] as const
                      ).map(([id, label], tabIdx, arr) => {
                        const selected = taskFilter === id;
                        return (
                          <SoapBubbleButton
                            key={id}
                            ref={(el) => {
                              taskTabRefs.current[id] = el;
                            }}
                            role="tab"
                            aria-selected={selected}
                            tabIndex={selected ? 0 : -1}
                            className="tasks-bubble-filter-tab"
                            tint={selected ? (isDarkTheme ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)') : 'auto'}
                            opacity={selected ? (isDarkTheme ? 0.22 : 0.12) : -1}
                            style={{ fontSize: 12.5 }}
                            onClick={() => {
                              setSessionAddedIds({});
                              setTaskFilter(id);
                            }}
                            onKeyDown={(e) => {
                              let nextIdx: number | null = null;
                              if (e.key === 'ArrowRight') nextIdx = (tabIdx + 1) % arr.length;
                              else if (e.key === 'ArrowLeft') nextIdx = (tabIdx - 1 + arr.length) % arr.length;
                              else if (e.key === 'Home') nextIdx = 0;
                              else if (e.key === 'End') nextIdx = arr.length - 1;
                              if (nextIdx === null) return;
                              e.preventDefault();
                              const [nextId] = arr[nextIdx];
                              setSessionAddedIds({});
                              setTaskFilter(nextId);
                              taskTabRefs.current[nextId]?.focus();
                            }}
                          >
                            {label}
                          </SoapBubbleButton>
                        );
                      })}
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (taskTitle.trim()) pendingAddRef.current = true;
                      addTask(taskSubId || state.subjects[0]?.id, taskTitle, taskDue, taskImp, taskEst);
                      if (taskTitle.trim()) notify(`Added "${taskTitle.trim()}"`);
                      setTaskTitle('');
                    }}
                    className="study-form-bar"
                  >
                    <SoapBubbleMenu
                      triggerLabel="Select subject"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{state.subjects.find((s) => s.id === taskSubId)?.code ?? state.subjects[0]?.code ?? 'Subject'}</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={state.subjects.map((s) => ({
                        label: s.code,
                        onSelect: () => setTaskSubId(s.id),
                      }))}
                    />
                    <input
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Add assignment or revision..."
                      aria-label="Task title"
                      className="study-input study-input-grow"
                    />
                    <SoapBubbleMenu
                      triggerLabel="Select priority"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{taskImp === 'high' ? 'High priority' : taskImp === 'medium' ? 'Medium' : 'Low'}</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={[
                        { label: 'High priority', onSelect: () => setTaskImp('high') },
                        { label: 'Medium', onSelect: () => setTaskImp('medium') },
                        { label: 'Low', onSelect: () => setTaskImp('low') },
                      ]}
                    />
                    <SoapBubbleMenu
                      triggerLabel="Select duration"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{taskEst}m</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={[25, 45, 60, 90].map((m) => ({
                        label: `${m}m`,
                        onSelect: () => setTaskEst(m),
                      }))}
                    />
                    <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} aria-label="Task due date" className="study-input study-input-date" />
                    <SoapBubbleButton
                      type="submit"
                      className="tasks-add-bubble-btn"
                      tint={isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)'}
                      opacity={0.92}
                      style={{ fontSize: 13.5, color: 'var(--theme-button-ink)' }}
                    >
                      <Plus size={15} />
                      <span>Add task</span>
                    </SoapBubbleButton>
                  </form>

                  <div key={taskFilter} style={{ display: 'grid', gap: 10, marginTop: '1.5rem' }}>
                    {visibleTasks.map(({ task, subject, score }, idx) => {
                      const isAdded = Boolean(sessionAddedIds[task.id]) || newlyAddedTaskId === task.id;
                      const isExiting = Boolean(exitingTaskIds[task.id]);
                      const useFallback = visibleTasks.length > 4 && idx >= 4;
                      return (
                        <div
                          key={task.id}
                          className={`task-row-item ${isAdded ? 'is-added' : ''} ${isExiting ? 'is-exiting' : ''}`.trim()}
                          style={{
                            ['--task-delay' as string]: isAdded ? '0ms' : `${Math.min(idx, 10) * 50}ms`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 12,
                            padding: '0.9rem 1.15rem',
                            borderRadius: 14,
                            border: '1px solid var(--theme-border)',
                            background: 'var(--theme-background)',
                            opacity: task.completed ? 0.55 : 1,
                          }}
                        >
                          <div className="task-row-main">
                            {useFallback ? (
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={task.completed}
                                aria-label={`Mark ${task.title} ${task.completed ? 'incomplete' : 'complete'}`}
                                className="soap-bubble-surface soap-bubble-button soap-bubble-icon-button tasks-check-bubble"
                                style={{
                                  fontSize: 9.5,
                                  color: task.completed ? 'var(--theme-button-ink)' : 'var(--theme-ink)',
                                  background: task.completed ? 'var(--theme-ink)' : undefined,
                                }}
                                onClick={() => handleAnimatedToggleTask(task.id, task.completed, task.title)}
                              >
                                <span className="soap-bubble-button-content">
                                  {task.completed && <Check size={11} />}
                                </span>
                              </button>
                            ) : (
                              <SoapBubbleIconButton
                                role="checkbox"
                                aria-checked={task.completed}
                                aria-label={`Mark ${task.title} ${task.completed ? 'incomplete' : 'complete'}`}
                                className="tasks-check-bubble"
                                tint={task.completed ? (isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)') : 'auto'}
                                opacity={task.completed ? 0.92 : -1}
                                style={{
                                  fontSize: 9.5,
                                  color: task.completed ? 'var(--theme-button-ink)' : 'var(--theme-ink)',
                                }}
                                onClick={() => handleAnimatedToggleTask(task.id, task.completed, task.title)}
                              >
                                {task.completed ? <Check size={11} /> : <span aria-hidden="true" />}
                              </SoapBubbleIconButton>
                            )}
                            <div>
                              <div style={{ fontWeight: 550, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                              <div style={{ fontSize: 12, color: 'var(--theme-ink-muted)' }}>
                                {subject?.code ?? 'Study'} · Due {task.dueDate} · ~{task.estimatedMinutes}m
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {useFallback ? (
                              <button
                                type="button"
                                className="soap-bubble-surface soap-bubble-button tasks-bubble-chip"
                                title="Click to cycle importance"
                                style={{ fontSize: 11 }}
                                onClick={() => cycleTaskImportance(task.id)}
                              >
                                <span className="soap-bubble-button-content">
                                  {task.importance} · Score {score}
                                </span>
                              </button>
                            ) : (
                              <SoapBubbleButton
                                className="tasks-bubble-chip"
                                title="Click to cycle importance"
                                style={{ fontSize: 11 }}
                                onClick={() => cycleTaskImportance(task.id)}
                              >
                                {task.importance} · Score {score}
                              </SoapBubbleButton>
                            )}
                            {!task.completed && (
                              useFallback ? (
                                <button
                                  type="button"
                                  aria-label="Start focus session"
                                  title="Start focus session"
                                  className="soap-bubble-surface soap-bubble-button soap-bubble-icon-button tasks-bubble-icon-btn"
                                  style={{ fontSize: 11 }}
                                  onClick={() => {
                                    startTaskFocus(task.id, task.estimatedMinutes);
                                    onSelectSection('focus-timer');
                                  }}
                                >
                                  <span className="soap-bubble-button-content">
                                    <Play size={11} />
                                  </span>
                                </button>
                              ) : (
                                <SoapBubbleIconButton
                                  aria-label="Start focus session"
                                  title="Start focus session"
                                  className="tasks-bubble-icon-btn"
                                  style={{ fontSize: 11 }}
                                  onClick={() => {
                                    startTaskFocus(task.id, task.estimatedMinutes);
                                    onSelectSection('focus-timer');
                                  }}
                                >
                                  <Play size={11} />
                                </SoapBubbleIconButton>
                              )
                            )}
                            {useFallback ? (
                              <button
                                type="button"
                                aria-label="Delete task"
                                title="Delete task"
                                className="soap-bubble-surface soap-bubble-button soap-bubble-icon-button tasks-bubble-icon-btn"
                                style={{ fontSize: 11, color: 'var(--theme-ink-muted)' }}
                                onClick={() => handleAnimatedDeleteTask(task.id)}
                              >
                                <span className="soap-bubble-button-content">
                                  <Trash2 size={13} />
                                </span>
                              </button>
                            ) : (
                              <SoapBubbleIconButton
                                aria-label="Delete task"
                                title="Delete task"
                                className="tasks-bubble-icon-btn"
                                style={{ fontSize: 11, color: 'var(--theme-ink-muted)' }}
                                onClick={() => handleAnimatedDeleteTask(task.id)}
                              >
                                <Trash2 size={13} />
                              </SoapBubbleIconButton>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SoapBubbleMaterial>
              </div>
            )}

            {renderedSection === 'timetable' && (
              <div
                className={`timetable-panel tasks-bubble-stage is-${timetablePhase}`}
                data-theme={isDarkTheme ? 'dark' : 'light'}
                style={{ '--timetable-origin': timetableOrigin } as CSSProperties}
              >
                <canvas
                  ref={lightBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <canvas
                  ref={darkBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <SoapBubbleMaterial
                  key={isDarkTheme ? 'timetable-dark' : 'timetable-light'}
                  backdrop={isDarkTheme ? darkBackdropRef : lightBackdropRef}
                  {...(isDarkTheme ? DARK_TASKS_BUBBLE : LIGHT_TASKS_BUBBLE)}
                >
                  <h1>Weekly Timetable</h1>
                  <p className="components-main-description">
                    Filter by day and click Start on any study block to jump straight into a focused session.
                  </p>

                  <div
                    className="components-filter-toolbar timetable-stagger-row"
                    style={{ '--stagger-delay': '100ms', marginTop: '1.5rem' } as CSSProperties}
                  >
                    <div
                      className="components-filter-bar tasks-bubble-filter-bar"
                      role="tablist"
                      aria-label="Filter timetable by day"
                    >
                      {(['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map(
                        (day, tabIdx, arr) => {
                          const selected = timetableDayFilter === day;
                          return (
                            <SoapBubbleButton
                              key={day}
                              ref={(el) => {
                                timetableTabRefs.current[day] = el;
                              }}
                              role="tab"
                              aria-selected={selected}
                              tabIndex={selected ? 0 : -1}
                              className="tasks-bubble-filter-tab"
                              tint={selected ? (isDarkTheme ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)') : 'auto'}
                              opacity={selected ? (isDarkTheme ? 0.22 : 0.12) : -1}
                              style={{ fontSize: 12.5 }}
                              onClick={() => setTimetableDayFilter(day)}
                              onKeyDown={(e) => {
                                let nextIdx: number | null = null;
                                if (e.key === 'ArrowRight') nextIdx = (tabIdx + 1) % arr.length;
                                else if (e.key === 'ArrowLeft') nextIdx = (tabIdx - 1 + arr.length) % arr.length;
                                else if (e.key === 'Home') nextIdx = 0;
                                else if (e.key === 'End') nextIdx = arr.length - 1;
                                if (nextIdx === null) return;
                                e.preventDefault();
                                const nextDay = arr[nextIdx];
                                setTimetableDayFilter(nextDay);
                                timetableTabRefs.current[nextDay]?.focus();
                              }}
                            >
                              {day}
                            </SoapBubbleButton>
                          );
                        },
                      )}
                    </div>

                    <SoapBubbleButton
                      aria-expanded={timetableCalendarOpen}
                      aria-controls="timetable-calendar-panel"
                      className="tasks-bubble-filter-tab timetable-calendar-trigger"
                      tint={timetableCalendarOpen ? (isDarkTheme ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)') : 'auto'}
                      opacity={timetableCalendarOpen ? (isDarkTheme ? 0.22 : 0.12) : -1}
                      style={{ fontSize: 12.5 }}
                      onClick={() => setTimetableCalendarOpen((open) => !open)}
                    >
                      <Calendar size={14} aria-hidden="true" />
                      <span>Calendar</span>
                    </SoapBubbleButton>
                  </div>

                  {timetableCalendarOpen && (
                    <div id="timetable-calendar-panel" className="timetable-calendar-wrap">
                      <SoapBubbleSurface radius={20} interactive={0.25} className="timetable-calendar-bubble">
                        <div className="timetable-calendar-inner">
                          <div className="timetable-calendar-header">
                            <div className="timetable-calendar-title-group">
                              <strong className="timetable-calendar-month">
                                {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                              </strong>
                              <span className="timetable-calendar-sub">
                                Tap a date to select its study day and view planned blocks
                              </span>
                            </div>
                            <div className="timetable-calendar-nav">
                              <SoapBubbleButton
                                className="timetable-calendar-today-btn"
                                style={{ fontSize: 11.5 }}
                                onClick={() => {
                                  const now = new Date();
                                  setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                  const y = now.getFullYear();
                                  const m = String(now.getMonth() + 1).padStart(2, '0');
                                  const d = String(now.getDate()).padStart(2, '0');
                                  const iso = `${y}-${m}-${d}`;
                                  setSelectedCalendarIso(iso);
                                  const dayNames: TimetableSlot['day'][] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                                  setSlotDay(dayNames[now.getDay()]);
                                }}
                              >
                                Today
                              </SoapBubbleButton>
                              <SoapBubbleIconButton
                                aria-label="Previous month"
                                className="tasks-bubble-icon-btn"
                                style={{ fontSize: 11 }}
                                onClick={() =>
                                  setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                                }
                              >
                                <ChevronLeft size={14} />
                              </SoapBubbleIconButton>
                              <SoapBubbleIconButton
                                aria-label="Next month"
                                className="tasks-bubble-icon-btn"
                                style={{ fontSize: 11 }}
                                onClick={() =>
                                  setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                                }
                              >
                                <ChevronRight size={14} />
                              </SoapBubbleIconButton>
                              <SoapBubbleIconButton
                                aria-label="Close calendar"
                                className="tasks-bubble-icon-btn"
                                style={{ fontSize: 11 }}
                                onClick={() => setTimetableCalendarOpen(false)}
                              >
                                <X size={14} />
                              </SoapBubbleIconButton>
                            </div>
                          </div>

                          <div className="timetable-calendar-weekdays" aria-hidden="true">
                            {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((wd) => (
                              <span key={wd}>{wd}</span>
                            ))}
                          </div>

                          <div className="timetable-calendar-grid">
                            {calendarCells.map((cell) => {
                              const isSelected = cell.iso === selectedCalendarIso;
                              const todayIso = new Date().toISOString().slice(0, 10);
                              const isToday = cell.iso === todayIso;
                              return (
                                <button
                                  key={cell.iso}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCalendarIso(cell.iso);
                                    setSlotDay(cell.weekday);
                                    setTimetableDayFilter(cell.weekday);
                                  }}
                                  className={`timetable-calendar-cell ${cell.inMonth ? '' : 'is-outside'} ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`.trim()}
                                >
                                  <span className="timetable-calendar-daynum">{cell.dayNum}</span>
                                  <span className="timetable-calendar-markers">
                                    {cell.slots.slice(0, 3).map((slot) => {
                                      const sub = state.subjects.find((s) => s.id === slot.subjectId);
                                      return (
                                        <span
                                          key={slot.id}
                                          className="timetable-calendar-dot"
                                          style={{ background: sub?.color || 'var(--theme-ink)' }}
                                          title={`${slot.time} · ${slot.title}`}
                                        />
                                      );
                                    })}
                                    {cell.exams.length > 0 && (
                                      <span
                                        className="timetable-calendar-exam-dot"
                                        title={cell.exams.map((ex) => `Exam: ${ex.code}`).join(', ')}
                                      />
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {(() => {
                            const selectedCell = calendarCells.find((c) => c.iso === selectedCalendarIso);
                            if (!selectedCell) return null;
                            return (
                              <div className="timetable-calendar-footer">
                                <span>
                                  <strong>{selectedCell.weekday} · {selectedCell.iso}</strong>
                                  {' — '}
                                  {selectedCell.slots.length} block{selectedCell.slots.length === 1 ? '' : 's'}
                                  {selectedCell.exams.length > 0
                                    ? ` · Exam: ${selectedCell.exams.map((e) => e.code).join(', ')}`
                                    : ''}
                                  {selectedCell.tasksDue.length > 0
                                    ? ` · ${selectedCell.tasksDue.length} task${selectedCell.tasksDue.length === 1 ? '' : 's'} due`
                                    : ''}
                                </span>
                                <button
                                  type="button"
                                  className="timetable-calendar-showall"
                                  onClick={() => setTimetableDayFilter('All')}
                                >
                                  Show all days
                                </button>
                              </div>
                            );
                          })()}
                        </div>
                      </SoapBubbleSurface>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addTimetableSlot(slotDay, slotTime, slotSubId || state.subjects[0]?.id, slotTitle);
                      if (slotTitle.trim()) notify(`Scheduled ${slotDay} ${slotTime}`);
                      setSlotTitle('');
                    }}
                    className="study-form-bar timetable-stagger-row"
                    style={{ '--stagger-delay': '145ms' } as CSSProperties}
                  >
                    <SoapBubbleMenu
                      triggerLabel="Select day"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{slotDay}</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => ({
                        label: d,
                        onSelect: () => setSlotDay(d),
                      }))}
                    />
                    <SoapBubbleSurface
                      radius={9999}
                      interactive={0.45}
                      className="timetable-time-bubble"
                      style={{ fontSize: 12.5 }}
                    >
                      <input
                        type="time"
                        value={slotTime}
                        onChange={(e) => setSlotTime(e.target.value)}
                        aria-label="Study block time"
                        className="timetable-time-input"
                      />
                    </SoapBubbleSurface>
                    <SoapBubbleMenu
                      triggerLabel="Select subject"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{state.subjects.find((s) => s.id === slotSubId)?.code ?? state.subjects[0]?.code ?? 'Subject'}</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={state.subjects.map((s) => ({
                        label: s.code,
                        onSelect: () => setSlotSubId(s.id),
                      }))}
                    />
                    <input
                      value={slotTitle}
                      onChange={(e) => setSlotTitle(e.target.value)}
                      placeholder="Study block label..."
                      aria-label="Study block label"
                      className="study-input study-input-grow"
                    />
                    <SoapBubbleButton
                      type="submit"
                      className="tasks-add-bubble-btn"
                      tint={isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)'}
                      opacity={0.92}
                      style={{ fontSize: 13.5, color: 'var(--theme-button-ink)' }}
                    >
                      <Plus size={15} />
                      <span>Add block</span>
                    </SoapBubbleButton>
                  </form>

                  <SoapBubbleMaterial
                  key={isDarkTheme ? 'progress-dark' : 'progress-light'}
                  {...(isDarkTheme ? {} : LIGHT_PROGRESS_BUBBLE)}
                >
                    <div
                      key={timetableDayFilter}
                      className="components-card-grid timetable-slots-grid"
                      style={{
                        marginTop: '1.5rem',
                        '--slot-base-delay': timetablePhase === 'opening' ? '180ms' : '0ms',
                      } as CSSProperties}
                    >
                      {state.timetable
                        .filter((s) => timetableDayFilter === 'All' || s.day === timetableDayFilter)
                        .map((slot, idx) => {
                          const sub = state.subjects.find((s) => s.id === slot.subjectId);
                          return (
                            <SoapBubbleSurface
                              key={slot.id}
                              interactive={0.6}
                              radius={16}
                              className="progress-bubble-card timetable-slot-item timetable-bubble-card"
                              style={{ '--stagger-idx': idx } as CSSProperties}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--theme-ink-muted)', width: '100%' }}>
                                <span><Clock size={12} style={{ display: 'inline', marginRight: 4 }} />{slot.day} · {slot.time}</span>
                                <button
                                  type="button"
                                  onClick={() => removeTimetableSlot(slot.id)}
                                  aria-label="Remove block"
                                  style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'inherit' }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                              <strong style={{ fontSize: 16, marginTop: 6 }}>{slot.title}</strong>
                              <span style={{ fontSize: 12, opacity: 0.68, marginTop: 4 }}>{sub?.name ?? 'Independent Study'}</span>
                              <div style={{ marginTop: 12 }}>
                                <button
                                  type="button"
                                  className="study-pill-chip"
                                  onClick={() => {
                                    startTaskFocus(state.tasks[0]?.id ?? '', 45);
                                    onSelectSection('focus-timer');
                                  }}
                                >
                                  <Play size={11} />
                                  <span>Start block</span>
                                </button>
                              </div>
                            </SoapBubbleSurface>
                          );
                        })}
                    </div>
                  </SoapBubbleMaterial>
                </SoapBubbleMaterial>
              </div>
            )}

            {renderedSection === 'flashcards' && (
              <div
                className="tasks-bubble-stage"
                data-theme={isDarkTheme ? 'dark' : 'light'}
              >
                <canvas
                  ref={lightBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <canvas
                  ref={darkBackdropRef}
                  width={64}
                  height={64}
                  className="tasks-backdrop-layer"
                  aria-hidden="true"
                />
                <SoapBubbleMaterial
                  key={isDarkTheme ? 'flashcards-dark' : 'flashcards-light'}
                  backdrop={isDarkTheme ? darkBackdropRef : lightBackdropRef}
                  {...(isDarkTheme ? DARK_TASKS_BUBBLE : LIGHT_TASKS_BUBBLE)}
                >
                  <h1>Active Recall & Notes</h1>
                  <p className="components-main-description">
                    Click any card to reveal the answer, mark mastery progress, or capture quick formulas in your local scratchpad.
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addFlashcard(cardSubId || state.subjects[0]?.id, cardFront, cardBack);
                      if (cardFront.trim()) notify('Added flashcard');
                      setCardFront('');
                      setCardBack('');
                    }}
                    className="study-form-bar"
                  >
                    <SoapBubbleMenu
                      triggerLabel="Select subject"
                      className="tasks-bubble-menu"
                      label={
                        <span className="tasks-menu-label">
                          <span>{state.subjects.find((s) => s.id === cardSubId)?.code ?? state.subjects[0]?.code ?? 'Subject'}</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </span>
                      }
                      style={{ fontSize: 12.5 }}
                      items={state.subjects.map((s) => ({
                        label: s.code,
                        onSelect: () => setCardSubId(s.id),
                      }))}
                    />
                    <input
                      value={cardFront}
                      onChange={(e) => setCardFront(e.target.value)}
                      placeholder="Question / prompt..."
                      aria-label="Flashcard question"
                      className="study-input study-input-grow"
                    />
                    <input
                      value={cardBack}
                      onChange={(e) => setCardBack(e.target.value)}
                      placeholder="Answer..."
                      aria-label="Flashcard answer"
                      className="study-input study-input-grow"
                    />
                    <SoapBubbleButton
                      type="submit"
                      className="tasks-add-bubble-btn"
                      tint={isDarkTheme ? 'rgb(242, 242, 242)' : 'rgb(23, 23, 23)'}
                      opacity={0.92}
                      style={{ fontSize: 13.5, color: 'var(--theme-button-ink)' }}
                    >
                      <Plus size={15} />
                      <span>Add card</span>
                    </SoapBubbleButton>
                  </form>

                  <div className="components-card-grid" style={{ marginTop: '1.5rem' }}>
                    {state.flashcards.map((card) => {
                      const flipped = Boolean(flippedCards[card.id]);
                      const sub = state.subjects.find((s) => s.id === card.subjectId);
                      return (
                        <div key={card.id} className="study-interactive-card" style={{ justifyContent: 'space-between', minHeight: 190 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                            <span style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.65 }}>{sub?.code ?? 'Note'} · {flipped ? 'ANSWER' : 'QUESTION'}</span>
                            <SoapBubbleIconButton
                              onClick={() => removeFlashcard(card.id)}
                              aria-label="Remove card"
                              className="tasks-bubble-icon-btn"
                              style={{ fontSize: 11, color: 'var(--theme-ink-muted)' }}
                            >
                              <Trash2 size={13} />
                            </SoapBubbleIconButton>
                          </div>

                          <button
                            type="button"
                            onClick={() => setFlippedCards((prev) => ({ ...prev, [card.id]: !prev[card.id] }))}
                            style={{ border: 0, background: 'transparent', textAlign: 'left', padding: '10px 0', cursor: 'pointer', color: 'var(--theme-ink)', fontSize: 15, fontWeight: flipped ? 450 : 600, lineHeight: 1.5 }}
                          >
                            {flipped ? card.back : card.front}
                          </button>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                            <span style={{ fontSize: 11.5, color: 'var(--theme-ink-muted)' }}>Tap text to flip</span>
                            <SoapBubbleButton
                              className="tasks-bubble-chip"
                              tint={card.mastery === 'mastered' ? (isDarkTheme ? 'rgb(255, 255, 255)' : 'rgb(23, 23, 23)') : 'auto'}
                              opacity={card.mastery === 'mastered' ? (isDarkTheme ? 0.2 : 0.1) : -1}
                              style={{ fontSize: 11.5 }}
                              onClick={() => toggleFlashcardMastery(card.id)}
                            >
                              {card.mastery === 'mastered' ? 'Mastered ✓' : 'Mark mastered'}
                            </SoapBubbleButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: '2rem', padding: '1.25rem', borderRadius: 16, border: '1px solid var(--theme-border)', background: 'var(--components-selection-background)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Quick Study Scratchpad (Auto-saved)</div>
                    <textarea
                      value={state.quickNotes}
                      onChange={(e) => setQuickNotes(e.target.value)}
                      rows={4}
                      placeholder="Jot down formulas, exam reminders, or active recall cues..."
                      className="study-scratchpad-textarea"
                    />
                  </div>
                </SoapBubbleMaterial>
              </div>
            )}

            {renderedSection === 'progress' && (
              <div>
                <h1>Study Progress</h1>
                <p className="components-main-description">
                  Real-time breakdown of completed focus sessions, flashcards mastered, and subject completion readiness.
                </p>

                <SoapBubbleMaterial
                  key={isDarkTheme ? 'progress-dark' : 'progress-light'}
                  {...(isDarkTheme ? {} : LIGHT_PROGRESS_BUBBLE)}
                >
                  <div className="components-card-grid" style={{ marginTop: '1.75rem' }}>
                    <SoapBubbleSurface interactive={0.35} radius={16} className="progress-bubble-card">
                      <span style={{ fontSize: 12, color: 'var(--theme-ink-muted)' }}>FOCUS SESSIONS COMPLETED</span>
                      <div className="progress-stat-value">
                        {state.completedSessions}
                      </div>
                    </SoapBubbleSurface>
                    <SoapBubbleSurface interactive={0.35} radius={16} className="progress-bubble-card">
                      <span style={{ fontSize: 12, color: 'var(--theme-ink-muted)' }}>TOTAL FOCUS TIME</span>
                      <div className="progress-stat-value">
                        {formatFocusDuration(state.focusMinutesLogged)}
                      </div>
                    </SoapBubbleSurface>
                    <SoapBubbleSurface interactive={0.35} radius={16} className="progress-bubble-card">
                      <span style={{ fontSize: 12, color: 'var(--theme-ink-muted)' }}>CARDS & TASKS MASTERED</span>
                      <div className="progress-stat-value">
                        {state.tasks.filter((t) => t.completed).length + state.flashcards.filter((f) => f.mastery === 'mastered').length}
                      </div>
                    </SoapBubbleSurface>
                  </div>
                </SoapBubbleMaterial>

                {/* Subject Mastery Bars */}
                <div style={{ marginTop: '1.75rem', padding: '1.4rem', borderRadius: 16, border: '1px solid var(--theme-border)', background: 'var(--theme-background)' }}>
                  <div className="progress-readiness-head">
                    <strong style={{ fontSize: 15 }}>Subject Readiness & Confidence</strong>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--theme-ink-muted)' }}>
                      <Flame size={14} /> Active streak healthy
                    </span>
                  </div>
                  <div style={{ display: 'grid', gap: 14 }}>
                    {state.subjects.map((sub) => {
                      const pct = sub.confidence === 'high' ? 88 : sub.confidence === 'medium' ? 62 : 34;
                      return (
                        <div key={sub.id} style={{ display: 'grid', gap: 6 }}>
                          <div className="progress-subject-row">
                            <span><strong>{sub.code}</strong> · {sub.name}</span>
                            <span style={{ color: 'var(--theme-ink-muted)' }}>{sub.confidence} ({pct}%)</span>
                          </div>
                          <div style={{ height: 7, borderRadius: 999, background: 'var(--components-selection-background)', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--theme-ink)', borderRadius: 999, transition: 'width 0.35s ease' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* RIGHT STICKY OUTLINE */}
      <aside className="components-right-sidebar" aria-label="On this page">
        <p className="components-sidebar-label">{CONTENT.studyHub.outlineTitle}</p>
        <nav>
          {CONTENT.studyHub.outlineItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                if (activeSection !== 'overview') onSelectSection('overview');
                requestAnimationFrame(() => {
                  document.querySelector(item.href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
    </div>
  );
}
