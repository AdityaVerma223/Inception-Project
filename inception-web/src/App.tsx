import { useCallback, useEffect, useRef, useState } from 'react';
import { type RouteId, type StudySectionSlug } from '@/content';
import { LoadingStage } from '@/components/shell/LoadingStage';
import { Navbar } from '@/components/shell/Navbar';
import { Footer } from '@/components/shell/Footer';
import { HeroSection } from '@/components/sections/HeroSection';
import { StandoutSection } from '@/components/sections/StandoutSection';
import { FeatureCarouselSection } from '@/components/sections/FeatureCarouselSection';
import { ShowcaseSection } from '@/components/sections/ShowcaseSection';
import { FinaleSection } from '@/components/sections/FinaleSection';
import { StudyHubPage } from '@/components/study/StudyHubPage';
import { FocusAudioDock } from '@/components/shell/FocusAudioDock';
import { QuickCommandModal } from '@/components/shell/QuickCommandModal';
import { StudyRuntimeProvider, useStudyRuntime } from '@/lib/study-context';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { SignInPage } from '@/components/shell/SignInPage';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function parseUrlHash(): { route: RouteId; section: StudySectionSlug; explicitSignIn: boolean } {
  if (typeof window === 'undefined') return { route: 'home', section: 'overview', explicitSignIn: false };
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'signin') return { route: 'home', section: 'overview', explicitSignIn: true };
  if (hash.startsWith('study/')) {
    const slug = hash.replace('study/', '') as StudySectionSlug;
    return { route: 'study', section: slug || 'overview', explicitSignIn: false };
  }
  if (hash === 'study') return { route: 'study', section: 'overview', explicitSignIn: false };
  return { route: 'home', section: 'overview', explicitSignIn: false };
}

function InceptionShell() {
  const initial = parseUrlHash();
  const [route, setRoute] = useState<RouteId>(initial.route);
  const [studySection, setStudySection] = useState<StudySectionSlug>(initial.section);
  const [searchQuery, setSearchQuery] = useState('');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
    const system = getSystemTheme();
    document.documentElement.dataset.theme = system;
    return system;
  });
  const [revealed, setRevealed] = useState(true);
  const [overContrast, setOverContrast] = useState(false);
  const surfaceRef = useRef<HTMLElement>(null);
  const { store } = useStudyRuntime();
  const {
    user,
    authReady,
    signInOpen,
    pendingDestination,
    openSignIn,
    closeSignIn,
    clearPendingDestination,
  } = useAuth();
  const prevUserIdRef = useRef<string | null>(null);
  const wasSignInVisibleRef = useRef(false);

  const commitNavigation = useCallback(
    (targetRoute: RouteId, section?: StudySectionSlug, hash?: string) => {
      setRoute(targetRoute);
      if (section) setStudySection(section);
      try {
        window.location.hash =
          targetRoute === 'study'
            ? section && section !== 'overview'
              ? `#study/${section}`
              : '#study'
            : hash || '';
      } catch {}
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (hash && targetRoute === 'home') {
            document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            surfaceRef.current?.scrollTo({ top: 0, behavior: 'auto' });
          }
        });
      });
    },
    []
  );

  // Unified session-gate sync: direct #study guard, sign-in redirect, and sign-out return
  useEffect(() => {
    if (!authReady) return;
    const prevId = prevUserIdRef.current;
    const nextId = user?.id ?? null;
    prevUserIdRef.current = nextId;

    if (nextId) {
      const dest = pendingDestination;
      if (dest || signInOpen || wasSignInVisibleRef.current || window.location.hash === '#signin') {
        clearPendingDestination();
        closeSignIn();
        if (dest) {
          commitNavigation(dest.route, dest.section, dest.hash);
        } else {
          commitNavigation('study', 'overview');
        }
      }
      return;
    }

    if (prevId) {
      clearPendingDestination();
      closeSignIn();
      commitNavigation('home');
      return;
    }

    if (route === 'study') {
      openSignIn({ route: 'study', section: studySection });
      try {
        if (window.location.hash !== '#signin') {
          window.history.replaceState(null, '', '#signin');
        }
      } catch {}
    } else if (initial.explicitSignIn && window.location.hash === '#signin' && !signInOpen) {
      openSignIn(null);
    }
  }, [
    authReady,
    user,
    route,
    studySection,
    pendingDestination,
    signInOpen,
    openSignIn,
    closeSignIn,
    clearPendingDestination,
    commitNavigation,
    initial.explicitSignIn,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const applySystemTheme = (matches: boolean) => {
      const next: 'light' | 'dark' = matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    applySystemTheme(mediaQuery.matches);
    const onChange = (event: MediaQueryListEvent) => {
      applySystemTheme(event.matches);
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    }
    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      return next;
    });
  }, []);

  const handleBackToLanding = useCallback(() => {
    clearPendingDestination();
    closeSignIn();
    setRoute('home');
    try {
      window.location.hash = '';
    } catch {}
    requestAnimationFrame(() => {
      surfaceRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    });
  }, [clearPendingDestination, closeSignIn]);

  const handleNavigate = useCallback(
    (targetRoute: RouteId, section?: StudySectionSlug, hash?: string) => {
      const requiresAuth =
        targetRoute === 'study' || (targetRoute === 'home' && Boolean(hash && hash !== '#home'));
      if (!user && requiresAuth) {
        openSignIn({ route: targetRoute, section, hash });
        try {
          if (window.location.hash !== '#signin') {
            window.history.pushState(null, '', '#signin');
          }
        } catch {}
        surfaceRef.current?.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (!requiresAuth && targetRoute === 'home') {
        clearPendingDestination();
        closeSignIn();
      }
      commitNavigation(targetRoute, section, hash);
    },
    [user, openSignIn, clearPendingDestination, closeSignIn, commitNavigation]
  );

  const handleScrollTop = useCallback(() => {
    surfaceRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseUrlHash();
      if (next.explicitSignIn) {
        if (!user) {
          openSignIn();
        } else {
          commitNavigation('study', 'overview');
        }
        return;
      }
      if (next.route === 'study' && !user) {
        setRoute('study');
        setStudySection(next.section);
        openSignIn({ route: 'study', section: next.section });
        try {
          window.history.replaceState(null, '', '#signin');
        } catch {}
        return;
      }
      if (next.route === 'home') {
        closeSignIn();
      }
      setRoute(next.route);
      setStudySection(next.section);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user, openSignIn, closeSignIn, commitNavigation]);

  const authCheckPending = !authReady && (route === 'study' || signInOpen);
  const showSignInPage = authReady && !user && (signInOpen || route === 'study');
  wasSignInVisibleRef.current = showSignInPage;

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface || route !== 'home' || showSignInPage) {
      setOverContrast(false);
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const finale = document.querySelector('#finale-band');
        if (!finale) return;
        const top = finale.getBoundingClientRect().top;
        setOverContrast(top <= 48);
      });
    };

    surface.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      surface.removeEventListener('scroll', onScroll);
    };
  }, [route, showSignInPage]);

  return (
    <main className="loading-stage" id="top">
      <LoadingStage skipAnimation onRevealed={() => setRevealed(true)} />

      <article
        ref={surfaceRef}
        className="page-reveal-surface"
        data-home-layout="ken"
        data-launch-arrived={revealed ? 'true' : 'false'}
        style={{
          visibility: revealed ? 'visible' : 'hidden',
          opacity: revealed ? 1 : 0,
        }}
      >
        {authCheckPending ? (
          <section className="signin-page" aria-busy="true" aria-label="Checking session" />
        ) : showSignInPage ? (
          <SignInPage onBackToLanding={handleBackToLanding} />
        ) : (
          <>
            <Navbar
              route={route}
              studySection={studySection}
              theme={theme}
              overDark={overContrast}
              onToggleTheme={toggleTheme}
              onNavigate={handleNavigate}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenSearch={() => setCmdOpen(true)}
              sessionCount={167 + store.state.completedSessions}
            />

            {route === 'home' ? (
              <>
                <HeroSection ready={revealed} onNavigate={handleNavigate} />

                <StandoutSection onNavigate={handleNavigate} ready={revealed} />

                <FeatureCarouselSection ready={revealed} />

                <ShowcaseSection ready={revealed} />

                <div id="finale-band">
                  <FinaleSection onNavigate={handleNavigate} ready={revealed} />
                  <Footer
                    onNavigate={handleNavigate}
                    onScrollTop={handleScrollTop}
                    sessionCount={270 + store.state.completedSessions}
                  />
                </div>
              </>
            ) : user ? (
              <StudyHubPage
                activeSection={studySection}
                searchQuery={searchQuery}
                onSelectSection={(sec) => {
                  setStudySection(sec);
                  try {
                    window.location.hash = sec === 'overview' ? '#study' : `#study/${sec}`;
                  } catch {}
                  surfaceRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSearchChange={setSearchQuery}
              />
            ) : null}
          </>
        )}
      </article>

      {!showSignInPage && !authCheckPending && <FocusAudioDock onNavigate={handleNavigate} />}

      <QuickCommandModal
        open={cmdOpen && !showSignInPage && !authCheckPending}
        theme={theme}
        onClose={() => setCmdOpen(false)}
        onNavigate={handleNavigate}
        onToggleTheme={toggleTheme}
      />
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StudyRuntimeProvider>
        <InceptionShell />
      </StudyRuntimeProvider>
    </AuthProvider>
  );
}
