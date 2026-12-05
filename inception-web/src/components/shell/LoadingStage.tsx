import { useEffect, useState } from 'react';
import { CONTENT } from '@/content';
import { BrandMark } from './BrandMark';

interface LoadingStageProps {
  onRevealed?: () => void;
  skipAnimation?: boolean;
}

/**
 * Intro Construction & Reveal Stage matching reactdrops.dev's geometric opening sequence:
 * 1. Center square + subtle noise/gradient split into 2x2 hairline construction grid
 * 2. Wordmark ("inception") fades cleanly in center
 * 3. Overlay scrim parts & lifts smoothly into `.page-reveal-surface`
 */
export function LoadingStage({ onRevealed, skipAnimation = false }: LoadingStageProps) {
  const [phase, setPhase] = useState<'seed' | 'grid' | 'wordmark' | 'exiting' | 'done'>(() => {
    if (skipAnimation) return 'done';
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'done';
    }
    return 'seed';
  });

  useEffect(() => {
    if (phase === 'done') {
      onRevealed?.();
      return;
    }

    const t1 = window.setTimeout(() => setPhase('grid'), 280);
    const t2 = window.setTimeout(() => setPhase('wordmark'), 820);
    const t3 = window.setTimeout(() => setPhase('exiting'), 1450);
    const t4 = window.setTimeout(() => {
      setPhase('done');
      onRevealed?.();
    }, 2050);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`loading-stage-overlay phase-${phase}`}
      role="presentation"
      onClick={() => {
        setPhase('done');
        onRevealed?.();
      }}
      title="Click anywhere to skip intro"
    >
      <div className={`construction is-${phase}`}>
        <div className="construction-line line-horizontal guide-outer-top" />
        <div className="construction-line line-horizontal guide-outer-bottom" />
        <div className="construction-line line-vertical guide-outer-left" />
        <div className="construction-line line-vertical guide-outer-right" />
        <div className="construction-line line-horizontal split-guide guide-inner-top" />
        <div className="construction-line line-horizontal split-guide guide-inner-bottom" />
        <div className="construction-line line-vertical split-guide guide-inner-left" />
        <div className="construction-line line-vertical split-guide guide-inner-right" />

        <div className="gradient-square seed-square" />
        <div className="gradient-square grid-tile tile-top-left" />
        <div className="gradient-square grid-tile tile-top-right" />
        <div className="gradient-square grid-tile tile-bottom-left" />
        <div className="gradient-square grid-tile tile-bottom-right" />
      </div>

      <span className="brand-wordmark" aria-hidden="true">
        <BrandMark className="brand-wordmark-icon" />
        <span>{CONTENT.brand.wordmark}</span>
      </span>
    </div>
  );
}
