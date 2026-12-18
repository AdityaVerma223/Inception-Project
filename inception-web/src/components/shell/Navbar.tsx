import { useEffect, useRef, useState, useCallback, type MouseEvent } from 'react';
import { BookOpen, Clock, LogOut, Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useAuth } from '@/lib/auth-context';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  route: RouteId;
  studySection?: StudySectionSlug;
  theme: 'light' | 'dark';
  overDark?: boolean;
  onToggleTheme: () => void;
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenSearch?: () => void;
  sessionCount?: number;
}

export function Navbar({
  route,
  studySection = 'overview',
  theme,
  overDark = false,
  onToggleTheme,
  onNavigate,
  searchQuery = '',
  onSearchChange,
  onOpenSearch,
  sessionCount = CONTENT.brand.liveCount,
}: NavbarProps) {
  const { user, isDemo, signOut } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerCloseRef = useRef<HTMLButtonElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (e: globalThis.PointerEvent) => {
      if (!accountMenuRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    requestAnimationFrame(() => mobileDrawerCloseRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        requestAnimationFrame(() => mobileMenuTriggerRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    requestAnimationFrame(() => mobileMenuTriggerRef.current?.focus());
  }, []);

  const userInitial = (
    user?.email?.[0] ??
    user?.phone?.replace(/\D/g, '')[0] ??
    'U'
  ).toUpperCase();

  const renderAccountAction = () => {
    if (!user) {
      return (
        <button
          type="button"
          className="site-join-free"
          onClick={() => onNavigate('study', 'overview')}
        >
          {CONTENT.nav.primaryCta}
        </button>
      );
    }
    return (
      <div ref={accountMenuRef} className="nav-account-wrap">
        <button
          type="button"
          className="site-join-free nav-account-avatar"
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label="Account menu"
          title={user.email ?? user.phone ?? 'Account'}
          onClick={() => setAccountOpen((o) => !o)}
        >
          {userInitial}
        </button>
        {accountOpen && (
          <div className="nav-account-menu" role="menu">
            <div className="nav-account-meta">{user.email ?? user.phone}</div>
            <button
              type="button"
              role="menuitem"
              className="nav-account-item"
              onClick={() => {
                setAccountOpen(false);
                onNavigate('study', 'overview');
              }}
            >
              <BookOpen size={13} aria-hidden="true" />
              <span>Study Hub</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="nav-account-item"
              onClick={() => {
                setAccountOpen(false);
                void signOut();
              }}
            >
              <LogOut size={13} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    );
  };
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    visible: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, visible: false });

  const handleItemEnter = useCallback((e: MouseEvent<HTMLElement>) => {
    const pill = pillRef.current;
    if (!pill) return;
    const pillRect = pill.getBoundingClientRect();
    const targetRect = e.currentTarget.getBoundingClientRect();
    setIndicator({
      left: targetRect.left - pillRect.left,
      top: targetRect.top - pillRect.top,
      width: targetRect.width,
      height: targetRect.height,
      visible: true,
    });
  }, []);

  const handlePillLeave = useCallback(() => {
    setIndicator((prev) => ({ ...prev, visible: false }));
  }, []);

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, targetRoute?: RouteId, section?: StudySectionSlug, href?: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (!user && href !== '#home') {
      onNavigate(targetRoute ?? 'home', section, href);
      return;
    }
    if (targetRoute) {
      onNavigate(targetRoute, section);
    } else if (href && href.startsWith('#')) {
      if (route !== 'home') {
        onNavigate('home', undefined, href);
      } else {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const activeStudyTitle =
    studySection === 'overview'
      ? CONTENT.studyHub.title
      : CONTENT.studyHub.items.find((i) => i.id === studySection)?.title ?? CONTENT.studyHub.title;

  const renderMobileDrawer = () => {
    if (!mobileMenuOpen) return null;
    return (
      <div
        className="mobile-nav-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Site and Study Hub navigation"
        onClick={closeMobileMenu}
      >
        <nav
          id="mobile-navigation-drawer"
          className="mobile-nav-drawer"
          aria-label="Mobile navigation"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mobile-nav-header">
            <div className="mobile-nav-brand-row">
              <BrandMark className="site-brand-logo" />
              <span>{CONTENT.brand.name}</span>
              <span className="mobile-nav-session-pill" aria-label={`${sessionCount} active sessions`}>
                <span className="site-online-dot" aria-hidden="true" />
                <span>{sessionCount}</span>
              </span>
            </div>

            <button
              ref={mobileDrawerCloseRef}
              type="button"
              className="mobile-nav-close-btn"
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
            >
              <X size={16} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          <div className="mobile-nav-body">
            {onOpenSearch && (
              <button
                type="button"
                className="mobile-nav-search-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSearch();
                }}
              >
                <Search size={15} aria-hidden="true" />
                <span>Search modules, tasks, or focus tracks...</span>
              </button>
            )}

            <div className="mobile-nav-section">
              <div className="mobile-nav-group-label">Overview & Pages</div>
              <div className="mobile-nav-list">
                <a
                  href="#home"
                  className={`mobile-nav-link ${route === 'home' ? 'is-active' : ''}`}
                  onClick={(e) => handleLinkClick(e, 'home')}
                >
                  <span>Home Showcase</span>
                </a>
                {CONTENT.nav.homeLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className={`mobile-nav-link ${
                      route === 'study' && item.route === 'study' && studySection === 'overview' ? 'is-active' : ''
                    }`}
                    onClick={(e) => handleLinkClick(e, item.route, item.section, item.href)}
                  >
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mobile-nav-section">
              <div className="mobile-nav-group-label">{CONTENT.studyHub.sidebarSectionsLabel}</div>
              <div className="mobile-nav-list">
                <button
                  type="button"
                  className={`mobile-nav-link ${route === 'study' && studySection === 'overview' ? 'is-active' : ''}`}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('study', 'overview');
                  }}
                >
                  <span>All Study Modules</span>
                </button>
                {CONTENT.studyHub.sidebarGroups.map((group) => (
                  <div key={group.label} className="mobile-nav-subgroup">
                    <div className="mobile-nav-subgroup-label">{group.label}</div>
                    {group.items.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        className={`mobile-nav-link ${
                          route === 'study' && studySection === item.slug ? 'is-active' : ''
                        }`}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onNavigate('study', item.slug);
                        }}
                      >
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mobile-nav-footer">
            <button
              type="button"
              className="mobile-nav-tool-btn"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
            </button>

            {user ? (
              <button
                type="button"
                className="mobile-nav-tool-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>{isDemo ? 'Exit demo' : 'Sign out'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="mobile-nav-primary-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('study', 'overview');
                }}
              >
                <span>{CONTENT.nav.primaryCta}</span>
              </button>
            )}
          </div>
        </nav>
      </div>
    );
  };

  if (route === 'study') {
    return (
      <>
        <header className="site-navbar site-navbar-subpage">
          <div className="site-navbar-main">
            <a
              className="site-brand site-brand-with-label"
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              aria-label={`${CONTENT.brand.name} — Home`}
            >
              <BrandMark className="site-brand-logo" />
              <span className="site-brand-name">{CONTENT.brand.name}</span>
            </a>

            <button
              ref={mobileMenuTriggerRef}
              type="button"
              className="site-mobile-menu-trigger"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={15} aria-hidden="true" />
              <span className="site-mobile-section-label">{activeStudyTitle}</span>
            </button>

            <nav className="site-nav-links" aria-label="Primary">
              {CONTENT.nav.subpageLinks.map((item) => (
                <a
                  key={item.label}
                  className={`site-nav-link ${route === item.route ? 'is-current' : ''}`}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.route, item.section, item.href)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="site-navbar-actions">
            <span className="site-online-count" aria-label={`${sessionCount} active sessions`}>
              <span className="site-online-dot" aria-hidden="true" />
              <span>{sessionCount}</span>
            </span>

            <label className="site-subpage-search" onClick={onOpenSearch} style={{ cursor: 'pointer' }}>
              <Search className="site-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={`${CONTENT.nav.searchPlaceholder} (⌘K)`}
                aria-label="Search study modules"
              />
            </label>

            <button
              type="button"
              className="site-subpage-mobile-search"
              onClick={onOpenSearch}
              aria-label="Search study modules"
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              className="site-subpage-chip"
              onClick={() => onNavigate('study', 'tasks')}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Tasks</span>
            </button>

            <button
              type="button"
              className="site-subpage-chip hide-on-tablet"
              onClick={() => onNavigate('study', 'soundscapes')}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Music</span>
            </button>

            <button
              type="button"
              className="site-theme-toggle site-subpage-theme-toggle"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <Sun className="theme-icon theme-icon-sun" size={16} aria-hidden="true" />
              <Moon className="theme-icon theme-icon-moon" size={16} aria-hidden="true" />
            </button>

            {renderAccountAction()}
          </div>
        </header>
        {renderMobileDrawer()}
      </>
    );
  }

  return (
    <>
      <header
        className={`site-navbar site-navbar-borderless site-navbar-home site-navbar-ken site-navbar-home-right ${
          overDark ? 'is-over-dark is-over-contrast' : ''
        }`}
      >
        <div className="site-navbar-actions">
          <div
            ref={pillRef}
            className={`site-navbar-unified-pill ${indicator.visible ? 'has-shared-indicator' : ''}`}
            onMouseLeave={handlePillLeave}
          >
            <span
              className="site-navbar-hover-indicator"
              data-shared-hover-indicator="true"
              aria-hidden="true"
              style={{
                opacity: indicator.visible ? 1 : 0,
                width: `${indicator.width}px`,
                height: `${indicator.height}px`,
                transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
                transition: indicator.visible
                  ? 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), width 0.32s cubic-bezier(0.22, 1, 0.36, 1), height 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease'
                  : 'opacity 0.25s ease',
              }}
            />

            {CONTENT.nav.homeLinks.map((item) => (
              <a
                key={item.label}
                className="site-unified-pill-item site-unified-pill-desktop"
                href={item.href}
                onMouseEnter={handleItemEnter}
                onClick={(e) => handleLinkClick(e, item.route, item.section, item.href)}
                aria-label={item.label}
              >
                {item.icon === 'clock' && <Clock size={14} aria-hidden="true" />}
                {item.icon === 'sparkles' && <Sparkles size={14} aria-hidden="true" />}
                <span>{item.label}</span>
              </a>
            ))}

            <button
              ref={mobileMenuTriggerRef}
              type="button"
              className="site-unified-pill-item site-unified-pill-mobile-menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={14} aria-hidden="true" />
              <span>Menu</span>
            </button>

            {onOpenSearch && (
              <button
                type="button"
                className="site-unified-pill-item site-unified-pill-mobile-search"
                aria-label="Search modules and commands"
                onClick={onOpenSearch}
              >
                <Search size={14} aria-hidden="true" />
              </button>
            )}

            <span
              className="site-unified-pill-item site-online-count is-tablet-up"
              onMouseEnter={handleItemEnter}
            >
              <span className="site-online-dot" aria-hidden="true" />
              <span>{sessionCount}</span>
            </span>

            <button
              className="site-theme-toggle"
              type="button"
              onMouseEnter={handleItemEnter}
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <Sun className="theme-icon theme-icon-sun" size={16} aria-hidden="true" />
              <Moon className="theme-icon theme-icon-moon" size={16} aria-hidden="true" />
            </button>
          </div>

          {renderAccountAction()}
        </div>
      </header>
      {renderMobileDrawer()}
    </>
  );
}
