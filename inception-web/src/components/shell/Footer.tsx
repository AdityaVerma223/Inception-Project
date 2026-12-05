import { useRef, useState, type PointerEvent } from 'react';
import { ArrowUp, ArrowUpRight, Sparkles, Star } from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';

interface FooterProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug, hash?: string) => void;
  onScrollTop: () => void;
  sessionCount?: number;
}

export function Footer({ onNavigate, onScrollTop, sessionCount = CONTENT.brand.streakStars }: FooterProps) {
  const dragStart = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const handleWordmarkDown = (e: PointerEvent<HTMLAnchorElement>) => {
    dragStart.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleWordmarkMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!dragging || dragStart.current === null) return;
    const dx = Math.max(-140, Math.min(140, e.clientX - dragStart.current));
    setDragOffset(dx);
  };

  const handleWordmarkUp = () => {
    dragStart.current = null;
    setDragging(false);
    setDragOffset(0);
  };

  return (
    <div className="showcase-collections-handoff" data-has-destination="true">
      {/* Community / Workspace CTA Band matching .home-community */}
      <section id="community" className="home-community">
        <div className="community-copy">
          <h2>{CONTENT.community.title}</h2>
          <p className="community-description">{CONTENT.community.description}</p>
        </div>

        <div className="community-actions">
          <div className="github-star-total">
            <Star size={16} aria-hidden="true" />
            <span>{sessionCount}</span>
            <span>{CONTENT.community.metricSuffix}</span>
          </div>

          <button
            type="button"
            className="github-star-action"
            onClick={() => onNavigate('study', 'overview')}
          >
            <Sparkles size={18} aria-hidden="true" />
            <span>{CONTENT.community.ctaLabel}</span>
            <span className="rd-link-arrow" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </button>
        </div>
      </section>

      {/* Contrast Dark Footer matching .home-footer */}
      <footer id="support" className="home-footer">
        <div className="footer-top">
          <a
            href="#top"
            className="footer-brand"
            onClick={(e) => {
              e.preventDefault();
              onScrollTop();
            }}
          >
            {CONTENT.brand.wordmark}
          </a>

          <p>
            {CONTENT.brand.tagline.split('\n').map((line, i) => (
              <span key={line}>
                {line}
                {i === 0 && <br />}
              </span>
            ))}
          </p>

          <nav aria-label="Footer navigation">
            {CONTENT.footer.links.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  if ('route' in item && item.route) {
                    onNavigate(item.route, 'section' in item ? item.section : undefined);
                  } else if (item.href.startsWith('#')) {
                    const target = document.querySelector(item.href);
                    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
              >
                <span className="masked-lift-text">{item.label}</span>
                <span className="rd-link-arrow rd-link-arrow--footer" aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <span>{CONTENT.brand.copyright}</span>
          <span>{CONTENT.brand.attribution}</span>
          <button type="button" className="footer-back-top" onClick={onScrollTop}>
            <span>{CONTENT.footer.backToTop}</span>
            <span className="rd-link-arrow rd-link-arrow--footer" aria-hidden="true">
              <ArrowUp size={15} />
            </span>
          </button>
        </div>

        <a
          href="#top"
          className={`footer-wordmark ${dragging ? 'is-dragging' : ''}`}
          aria-label="Scroll back to top"
          onPointerDown={handleWordmarkDown}
          onPointerMove={handleWordmarkMove}
          onPointerUp={handleWordmarkUp}
          onPointerCancel={handleWordmarkUp}
          onClick={(e) => {
            e.preventDefault();
            if (Math.abs(dragOffset) < 6) onScrollTop();
          }}
        >
          <span
            className="footer-wordmark-text"
            style={{
              transform: `translate3d(${dragOffset}px, 0, 0)`,
              transition: dragging ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {CONTENT.brand.wordmark}
          </span>
        </a>
      </footer>
    </div>
  );
}
