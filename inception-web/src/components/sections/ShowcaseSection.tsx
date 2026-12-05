import { useRef } from 'react';
import { Rocket } from 'lucide-react';
import { CONTENT } from '@/content';
import { useSectionEntrance } from '@/hooks/useSectionEntrance';
import { BrandMark } from '@/components/shell/BrandMark';

interface ShowcaseSectionProps {
  ready?: boolean;
}

/**
 * 3-Step Scroll Showcase Section matching reactdrops.dev's .showcase-collections-section:
 * - Step 1: Giant display headline + 4-facet BrandMark surrounded by floating numbered wireframe UI cards
 * - Step 2: Letter-by-letter staggered rolling reveal display headline
 * - Step 3: "Stay in flow" + Rocket icon expanding a dramatic black concave wipe into the Finale band
 */
export function ShowcaseSection({ ready = true }: ShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionEntrance(sectionRef, undefined, ready);

  const rollingLetters = Array.from(CONTENT.showcaseSteps.step2);

  return (
    <section
      ref={sectionRef}
      className="showcase-collections-section"
      data-launch-enabled="true"
    >
      {/* Step 1: Pick / Add Courses with Floating Wireframe Cards */}
      <div className="showcase-step-block">
        {CONTENT.showcaseSteps.wireframeCards.map((card) => (
          <div
            key={card.id}
            className={`showcase-floating-card showcase-source-card--${card.size}`}
            style={{ top: card.top, left: card.left }}
            aria-hidden="true"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="showcase-floating-index">{card.index}</span>
            </div>
            <div className="showcase-floating-label">{card.label}</div>
            <div>
              <div className="showcase-floating-bar" />
              <div className="showcase-floating-bar is-short" />
            </div>
          </div>
        ))}

        <div className="showcase-step-halo" data-entry-item>
          <h3 className="showcase-collection-title">{CONTENT.showcaseSteps.step1}</h3>
          <BrandMark className="showcase-collection-icon" />
        </div>
      </div>

      {/* Step 2: Letter-staggered rolling headline */}
      <div className="showcase-step-block">
        <div className="showcase-step-halo" data-entry-item>
          <h3 className="showcase-collection-title showcase-rolling-headline" aria-label={CONTENT.showcaseSteps.step2}>
            {rollingLetters.map((char, idx) =>
              char === ' ' ? (
                <span key={`sp-${idx}`} className="showcase-rolling-space" aria-hidden="true" />
              ) : (
                <span
                  key={`${char}-${idx}`}
                  className="showcase-roll-char"
                  style={{ transitionDelay: `${idx * 18}ms` }}
                  aria-hidden="true"
                >
                  {char}
                </span>
              )
            )}
          </h3>
        </div>
      </div>

      {/* Step 3: Stay in flow + Concave Rocket Sweep into #0b0b0b Finale */}
      <div className="showcase-rocket-transition">
        <div className="showcase-rocket-stage" data-entry-item>
          <h3 className="showcase-collection-title">{CONTENT.showcaseSteps.step3}</h3>
          <div className="showcase-rocket-flight-vehicle" aria-hidden="true">
            <Rocket size={56} strokeWidth={1.6} />
          </div>
        </div>

        <svg
          className="showcase-rocket-sweep-svg"
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M720 0 C720 215, 290 365, 0 385 L0 420 L1440 420 L1440 385 C1150 365, 720 215, 720 0 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}
