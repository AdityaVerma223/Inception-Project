/**
 * src/content.ts
 * ============================================================================
 * SINGLE CONTENT SOURCE FOR INCEPTION
 * Edit any brand string, navigation label, card headline, study category,
 * feature description, or image path right here without touching components.
 * ============================================================================
 */

export type RouteId = 'home' | 'study';

export type StudySectionSlug =
  | 'overview'
  | 'subjects'
  | 'tasks'
  | 'timetable'
  | 'focus-timer'
  | 'soundscapes'
  | 'flashcards'
  | 'progress';

export interface NavItem {
  label: string;
  href: string;
  route?: RouteId;
  section?: StudySectionSlug;
  icon?: 'book' | 'clock' | 'sparkles' | 'layers';
  hideOnMobile?: boolean;
}

export interface ShowcaseWireframeCard {
  id: string;
  index: string;
  label: string;
  size: 'small' | 'small-2x' | 'medium-2x' | 'large';
  ratio: 'square' | 'portrait' | 'wide';
  top: string;
  left: string;
  depth: number;
}

export interface StudyCatalogItem {
  id: StudySectionSlug;
  title: string;
  group: string;
  category: string;
  badge: string;
  description: string;
  latest?: boolean;
  previewType: 'subjects' | 'tasks' | 'timetable' | 'focus-orb' | 'progress' | 'fluid-notes' | 'soundscapes' | 'flashcards';
  image?: string;
}

export const CONTENT = {
  brand: {
    name: 'Inception',
    wordmark: 'inception',
    tagline: 'For the love of\ncalm focused study.',
    copyright: '© 2026 Inception',
    attribution: 'Built for deep focus. Backed by your plan.',
    liveCount: 181,
    streakStars: 284,
  },

  nav: {
    homeLinks: [
      { label: 'Study Hub', href: '#study', route: 'study', section: 'overview' },
      { label: 'Planner', href: '#study/tasks', route: 'study', section: 'tasks' },
      { label: 'Timetable', href: '#study/timetable', route: 'study', section: 'timetable', icon: 'clock', hideOnMobile: true },
      { label: 'Focus', href: '#study/focus-timer', route: 'study', section: 'focus-timer', icon: 'sparkles', hideOnMobile: true },
    ] as NavItem[],
    subpageLinks: [
      { label: 'Study Hub', href: '#study', route: 'study' },
      { label: 'Overview', href: '#home', route: 'home' },
    ] as NavItem[],
    searchPlaceholder: 'Search',
    primaryCta: 'Start now',
    secondaryPill: 'Modules',
  },

  hero: {
    placeholders: {
      alpineLandscape: '/placeholders/study-alpine.png',
      soundscapesAmbient: '/placeholders/soundscapes-ambient.jpg',
      depthCards: [
        '/placeholders/card-notes.png',
        '/placeholders/card-focus.png',
        '/placeholders/card-schedule.png',
        '/placeholders/card-progress.png',
      ],
    },
  },

  standout: {
    subtitle: 'Turn scattered deadlines into one calm study plan.',
    cta: 'All modules',
    viewer: {
      sidebarIntroLabel: 'Getting Started',
      sidebarIntroLink: 'Study Hub',
      sidebarCatalogLabel: 'Workspace',
      sidebarGroups: [
        { label: 'CORE', count: 1, item: 'Liquid Focus Orb', slug: 'focus-timer' as StudySectionSlug },
        { label: 'PLANNING', count: 3, item: 'Task Priority', slug: 'tasks' as StudySectionSlug },
      ],
      title: 'Liquid Focus Orb',
      description:
        'A liquid glass focus timer for deep work, with animated session states, live breathing cues, and interactive study tools.',
      tabs: ['Timer', 'Music', 'Tasks', 'Schedule'] as const,
      states: ['Idle', 'Focusing', 'Review', 'Recall', 'Break', 'Done', 'Paused'] as const,
      copyLabel: 'Reset session',
      replayLabel: 'Start',
      controlsTitle: 'Focus presets & audio',
      controlsInfo: 'Saved automatically',
      outlineTitle: 'On This Page',
      outlineLinks: ['Focus Orb', 'Focus Music', 'Today Tasks', 'Timetable', 'Flashcards', 'Progress'],
    },
  },

  focusModes: {
    presets: [
      { id: 'deep', label: 'Deep Focus', minutes: 50, orbState: 'Focusing' as const, subtitle: 'Zero-distraction marathon block' },
      { id: 'pomodoro', label: 'Pomodoro', minutes: 25, orbState: 'Focusing' as const, subtitle: 'Classic 25m sprint' },
      { id: 'recall', label: 'Active Recall', minutes: 15, orbState: 'Recall' as const, subtitle: 'Rapid memory testing' },
      { id: 'break', label: 'Recharge Break', minutes: 5, orbState: 'Break' as const, subtitle: 'Step back and reset' },
    ],
    tracks: [
      { id: 'lofi' as const, title: 'Lo-Fi Chords', subtitle: 'Warm ambient electric keys pad', tag: 'Musical' },
      { id: 'rain' as const, title: 'Rain on Glass', subtitle: 'Sculpted gentle rainfall texture', tag: 'Nature' },
      { id: 'gamma' as const, title: '40 Hz Gamma', subtitle: 'Stereo binaural focus frequency', tag: 'Binaural' },
      { id: 'brown' as const, title: 'Velvet Brown', subtitle: 'Deep low-pass noise masking', tag: 'Minimal' },
      { id: 'library' as const, title: 'Night Library', subtitle: 'Crickets + soft night breeze', tag: 'Ambience' },
      { id: 'ocean' as const, title: 'Ocean Waves', subtitle: 'Slow rolling surf with soft foam', tag: 'Nature' },
    ],
  },

  bentoCarousel: {
    eyebrow: 'Why Inception',
    headlineLine1: 'Calm to plan',
    headlineLine2: 'Built to focus with',
    subtitle: 'Give your semester structure. Keep every daily session effortless.',
    cards: [
      {
        id: 'drops',
        title: 'Priority scores\nevery day',
        description: 'Live urgency and confidence weighting.',
        counterLabel: 'FOCUS HOURS',
        counterValue: 14,
      },
      {
        id: 'source',
        title: 'Quick to\nschedule',
        description: 'Subjects and tasks. Stored locally.',
        codeLines: [
          '<StudySession',
          '  subject=',
          '  "Algorithms"',
          '/>',
        ],
      },
      {
        id: 'character',
        title: 'Carefully\norganized',
        description: 'Every deadline ranked with clarity.',
      },
      {
        id: 'responsive',
        title: 'For any\nroutine',
        description: 'Desktop, tablet, and mobile ready.',
        deviceWord: 'Focus',
      },
      {
        id: 'custom',
        title: 'Built to fit\nyour syllabus',
        description: 'Subjects, colors, and goals tailored to you.',
        swatches: ['#171717', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'],
      },
      {
        id: 'ai',
        title: 'A head start\nfor exams',
        description: 'Visual readiness before test week hits.',
      },
    ],
  },

  showcaseSteps: {
    step1: 'Add your courses',
    step2: 'Plan your week',
    step3: 'Stay in flow',
    wireframeCards: [
      { id: 'hero', index: '01', label: 'SUBJECTS', size: 'medium-2x', ratio: 'wide', top: '6%', left: '18%', depth: 0.45 },
      { id: 'nav', index: '02', label: 'PLAN', size: 'small-2x', ratio: 'square', top: '68%', left: '12%', depth: 0.32 },
      { id: 'card', index: '03', label: 'TASKS', size: 'medium-2x', ratio: 'portrait', top: '64%', left: '34%', depth: 0.55 },
      { id: 'cta', index: '04', label: 'FOCUS', size: 'small-2x', ratio: 'wide', top: '72%', left: '78%', depth: 0.42 },
      { id: 'form', index: '05', label: 'TIMER', size: 'small-2x', ratio: 'portrait', top: '12%', left: '54%', depth: 0.48 },
      { id: 'menu', index: '06', label: 'NOTES', size: 'medium-2x', ratio: 'portrait', top: '60%', left: '60%', depth: 0.62 },
      { id: 'input', index: '07', label: 'STREAK', size: 'small-2x', ratio: 'wide', top: '16%', left: '78%', depth: 0.36 },
      { id: 'footer', index: '08', label: 'GOALS', size: 'small-2x', ratio: 'portrait', top: '24%', left: '8%', depth: 0.38 },
      { id: 'modal', index: '09', label: 'EXAMS', size: 'small', ratio: 'wide', top: '8%', left: '38%', depth: 0.25 },
    ] as ShowcaseWireframeCard[],
  },

  finale: {
    headlineLine1: 'Your next semester',
    headlineLine2: 'starts with focus',
    subtitle: 'Open your workspace. Turn daily plans into calm momentum.',
    cta: 'Open study hub',
  },

  community: {
    title: 'Inception Workspace',
    description: 'Track subjects, rank deadlines, run timed focus sessions, and build study consistency.',
    ctaLabel: 'Launch Planner',
    metricSuffix: 'sessions',
  },

  footer: {
    links: [
      { label: 'Study Hub', href: '#study', route: 'study' as RouteId },
      { label: 'Features', href: '#features' },
      { label: 'Subjects', href: '#study/subjects', route: 'study' as RouteId, section: 'subjects' as StudySectionSlug },
      { label: 'Timetable', href: '#study/timetable', route: 'study' as RouteId, section: 'timetable' as StudySectionSlug },
      { label: 'Progress', href: '#study/progress', route: 'study' as RouteId, section: 'progress' as StudySectionSlug },
    ],
    backToTop: 'Back to top',
  },

  studyHub: {
    title: 'Study Hub',
    subtitle:
      "Here you'll find every planning module in your Inception workspace. Each section is interactive, saved locally, and ready for daily study.",
    sidebarIntroTitle: 'Getting Started',
    sidebarIntroItem: { label: 'Study Hub', slug: 'overview' as StudySectionSlug },
    sidebarSectionsLabel: 'Study Sections',
    // Customize, add, or reorder your study sidebar categories right here:
    sidebarGroups: [
      {
        label: 'SUBJECTS',
        items: [{ label: 'Subject Manager', slug: 'subjects' as StudySectionSlug }],
      },
      {
        label: 'PLANNING',
        items: [
          { label: 'Academic Tasks', slug: 'tasks' as StudySectionSlug },
          { label: 'Weekly Timetable', slug: 'timetable' as StudySectionSlug },
        ],
      },
      {
        label: 'STUDY TOOLS',
        items: [{ label: 'Active Recall & Notes', slug: 'flashcards' as StudySectionSlug }],
      },
      {
        label: 'INSIGHTS',
        items: [{ label: 'Study Progress', slug: 'progress' as StudySectionSlug }],
      },
      {
        label: 'DEEP FOCUS',
        items: [
          { label: 'Focus Timer & Orb', slug: 'focus-timer' as StudySectionSlug },
          { label: 'Focus Soundscapes', slug: 'soundscapes' as StudySectionSlug },
        ],
      },
    ],
    filterCategories: ['All', 'Subjects', 'Planning', 'Focus', 'Tools', 'Insights'] as const,
    latestHeading: 'Today Spotlight',
    allHeading: 'All Study Modules',
    outlineTitle: 'On This Page',
    outlineItems: [
      { label: 'Today Spotlight', href: '#latest-drops' },
      { label: 'All Study Modules', href: '#all-components' },
    ],
    items: [
      {
        id: 'subjects',
        title: 'Subject Manager',
        group: 'Subjects',
        category: 'Subjects',
        badge: 'Syllabus',
        latest: true,
        previewType: 'subjects',
        image: '/placeholders/study-alpine.png',
        description: 'Organize courses, confidence levels, and exam dates across your term.',
      },
      {
        id: 'tasks',
        title: 'Academic Tasks',
        group: 'Planning',
        category: 'Planning',
        badge: 'Priority Engine',
        latest: true,
        previewType: 'tasks',
        description: 'Rank assignments automatically by urgency and confidence, or launch focus in one tap.',
      },
      {
        id: 'timetable',
        title: 'Weekly Timetable',
        group: 'Planning',
        category: 'Planning',
        badge: 'Schedule',
        latest: true,
        previewType: 'timetable',
        description: 'Filter daily blocks Mon–Sun and launch any scheduled study session.',
      },
      {
        id: 'flashcards',
        title: 'Active Recall & Notes',
        group: 'Tools',
        category: 'Tools',
        badge: 'Memory',
        latest: true,
        previewType: 'flashcards',
        description: 'Flip-card spaced recall deck & fluid scratchpad saved per subject.',
      },
      {
        id: 'progress',
        title: 'Study Progress',
        group: 'Insights',
        category: 'Insights',
        badge: 'Analytics',
        latest: true,
        previewType: 'progress',
        description: 'Track completed hours, focus streak, and course readiness breakdown.',
      },
      {
        id: 'focus-timer',
        title: 'Focus Timer & Orb',
        group: 'Focus',
        category: 'Focus',
        badge: 'Interactive',
        previewType: 'focus-orb',
        description: 'Pomodoro & Deep Work timer paired with sound-reactive Liquid Glass Orb.',
      },
      {
        id: 'soundscapes',
        title: 'Focus Soundscapes',
        group: 'Focus',
        category: 'Focus',
        badge: '6 Live Tracks',
        previewType: 'soundscapes',
        description: 'Built-in ambient music & 40 Hz binaural audio synced directly with the orb.',
      },
    ] as StudyCatalogItem[],
  },
} as const;
