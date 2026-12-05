import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONTENT, type RouteId, type StudySectionSlug } from '@/content';
import { useSectionEntrance } from '@/hooks/useSectionEntrance';
import { FluidRipples } from '@/components/fluid-ripples';

interface FinaleSectionProps {
  onNavigate: (route: RouteId, section?: StudySectionSlug) => void;
  ready?: boolean;
}

/**
 * Contrast Finale Section matching reactdrops.dev's .home-finale:
 * - Lives inside the #0b0b0b backdrop directly after the Rocket concave sweep
 * - Centered oversized Plus Jakarta Sans heading + muted line + pill CTA with arrow circle
 * - Backed by interactive <FluidRipples /> from ReactDrops registry
 */
export function FinaleSection({ onNavigate, ready = true }: FinaleSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionEntrance(sectionRef, undefined, ready);

  return (
    <section
      ref={sectionRef}
      id="finale"
      className="home-finale"
      data-theme-section="contrast"
      aria-labelledby="finale-title"
    >
      <div
        className="finale-cursor-fluid"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.24,
          filter: 'grayscale(1) contrast(1.1)',
          mixBlendMode: 'screen',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 26%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 26%, black 100%)',
          pointerEvents: 'auto',
          zIndex: 0,
        }}
      >
        <FluidRipples theme="dark" borderRadius={0} height="100%" />
      </div>

      <div className="finale-main" style={{ pointerEvents: 'none' }}>
        <h2 id="finale-title" className="finale-title" data-entry-item>
          {CONTENT.finale.headlineLine1}
          <br />
          {CONTENT.finale.headlineLine2}
        </h2>

        <p data-entry-item>{CONTENT.finale.subtitle}</p>

        <button
          type="button"
          className="finale-button"
          style={{ pointerEvents: 'auto' }}
          data-entry-item
          onClick={() => onNavigate('study', 'overview')}
        >
          <span>{CONTENT.finale.cta}</span>
          <span className="rd-link-arrow" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </button>
      </div>
    </section>
  );
}
