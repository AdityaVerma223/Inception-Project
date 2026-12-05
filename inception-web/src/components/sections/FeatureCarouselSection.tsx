import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Code2, Monitor, Smartphone, Tablet } from 'lucide-react';
import { CONTENT } from '@/content';
import { useSectionEntrance } from '@/hooks/useSectionEntrance';

interface FeatureCarouselSectionProps {
  ready?: boolean;
}

/**
 * 6-Card Bento Feature Carousel matching reactdrops.dev's .how-it-works-section:
 * - Centered eyebrow + 2-line display heading + muted subtitle
 * - 3-up horizontal snap carousel on desktop / 1-up on mobile + < > footer navigation
 * - Authentic interactive visuals inside each of the 6 tiles
 */
export function FeatureCarouselSection({ ready = true }: FeatureCarouselSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useSectionEntrance(sectionRef, undefined, ready);

  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [selectedSwatch, setSelectedSwatch] = useState<string>(CONTENT.bentoCarousel.cards[4].swatches?.[0] ?? '#171717');
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncScrollButtons = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  const scrollByCard = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstTile = track.querySelector<HTMLElement>('.bento-tile');
    const step = firstTile ? firstTile.offsetWidth + 12 : track.clientWidth;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const cards = CONTENT.bentoCarousel.cards;

  return (
    <section
      ref={sectionRef}
      id="features"
      className="how-it-works-section home-features rd-section feature-carousel-section"
    >
      <div className="feature-carousel-header" data-entry-item>
        <p className="feature-carousel-eyebrow">{CONTENT.bentoCarousel.eyebrow}</p>
        <h2 className="feature-carousel-dual-h2">
          <span>{CONTENT.bentoCarousel.headlineLine1}</span>
          <span className="feature-dual-spacer" aria-hidden="true"> </span>
          <span>{CONTENT.bentoCarousel.headlineLine2}</span>
        </h2>
        <p className="feature-carousel-subtitle">{CONTENT.bentoCarousel.subtitle}</p>
      </div>

      <div className="feature-carousel" data-entry-item>
        <div ref={trackRef} className="feature-carousel-track" onScroll={syncScrollButtons}>
          {/* Card 1: Split-Flap Counter */}
          <article className="bento-tile bento-drops">
            <div className="bento-tile-art">
              <div className="bento-flip-counter">
                <div className="bento-flip-counter-face">
                  <div className="bento-flip-plus">+</div>
                  <div className="bento-flip-digits">
                    <div className="bento-flip-digit">1</div>
                    <div className="bento-flip-digit">4</div>
                  </div>
                </div>
                <div className="bento-flip-counter-caption">{cards[0].counterLabel}</div>
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[0].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[0].description}</p>
            </div>
          </article>

          {/* Card 2: Code / Task Structure Card */}
          <article className="bento-tile bento-source">
            <div className="bento-tile-art">
              <div className="bento-code-window">
                <div className="bento-window-bar" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span className="bento-window-dot" />
                    <span className="bento-window-dot" />
                    <span className="bento-window-dot" />
                  </div>
                  <Code2 size={14} style={{ opacity: 0.45 }} aria-hidden="true" />
                </div>
                <div className="bento-code-body">
                  {cards[1].codeLines?.map((line, i) => (
                    <div key={line} style={{ opacity: i === 1 ? 0.6 : 1 }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[1].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[1].description}</p>
            </div>
          </article>

          {/* Card 3: Stacked Typography / Aa Cards */}
          <article className="bento-tile bento-character">
            <div className="bento-tile-art">
              <div className="bento-character-stack" aria-hidden="true">
                <div className="character-halo-ring" />
                <div className="character-card character-card--grid" />
                <div className="character-card character-card--circles" />
                <div className="character-card character-card--type">
                  <span>Aa</span>
                  <div className="character-card-meta">
                    <i />
                    <span className="character-card-dot" />
                    <div className="character-card-line" />
                  </div>
                </div>
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[2].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[2].description}</p>
            </div>
          </article>

          {/* Card 4: Responsive Routine Device Switcher */}
          <article className="bento-tile bento-responsive">
            <div className="bento-tile-art">
              <div className="bento-device-demo">
                <div className="bento-device-stage">
                  <div className={`bento-device is-${device}`}>
                    <div className="bento-device-word">{cards[3].deviceWord}</div>
                    <div className="bento-device-tiles">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                </div>
                <div className="bento-device-picker" role="group" aria-label="Device layout selector">
                  <button
                    type="button"
                    aria-pressed={device === 'mobile'}
                    aria-label="Mobile"
                    onClick={() => setDevice('mobile')}
                  >
                    <Smartphone size={13} />
                  </button>
                  <button
                    type="button"
                    aria-pressed={device === 'tablet'}
                    aria-label="Tablet"
                    onClick={() => setDevice('tablet')}
                  >
                    <Tablet size={13} />
                  </button>
                  <button
                    type="button"
                    aria-pressed={device === 'desktop'}
                    aria-label="Desktop"
                    onClick={() => setDevice('desktop')}
                  >
                    <Monitor size={13} />
                  </button>
                </div>
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[3].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[3].description}</p>
            </div>
          </article>

          {/* Card 5: Syllabus Swatch Customization */}
          <article className="bento-tile bento-custom">
            <div className="bento-tile-art">
              <div className="bento-finishes">
                <div className="bento-finish-preview" style={{ background: selectedSwatch }}>
                  <div style={{ fontSize: 11, opacity: 0.72 }}>Subject Tag</div>
                  <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>CS 301 Systems</div>
                </div>
                <div className="bento-finish-controls" role="group" aria-label="Subject accent swatch">
                  {cards[4].swatches?.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-pressed={selectedSwatch === hex}
                      aria-label={`Select color ${hex}`}
                      onClick={() => setSelectedSwatch(hex)}
                    >
                      <span style={{ background: hex }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[4].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[4].description}</p>
            </div>
          </article>

          {/* Card 6: Exam Readiness Context Flow */}
          <article className="bento-tile bento-ai">
            <div className="bento-tile-art">
              <div className="bento-context-flow">
                {[
                  { label: 'Score', val: '93%' },
                  { label: 'Due', val: '18h' },
                  { label: 'Focus', val: '50m' },
                  { label: 'Ready', val: 'High' },
                ].map((metric) => (
                  <div key={metric.label} className="ai-logo-mark">
                    <span style={{ fontSize: 10, color: 'var(--theme-ink-muted)' }}>{metric.label}</span>
                    <strong style={{ fontSize: 18, fontWeight: 600 }}>{metric.val}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="feature-card-copy">
              <h3>
                {cards[5].title.split('\n').map((l, i) => (
                  <span key={l}>
                    {l}
                    {i === 0 && <br />}
                  </span>
                ))}
              </h3>
              <p>{cards[5].description}</p>
            </div>
          </article>
        </div>

        <div className="feature-carousel-footer">
          <button
            type="button"
            className="feature-carousel-nav-btn"
            aria-label="Previous features"
            disabled={!canPrev}
            onClick={() => scrollByCard(-1)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="feature-carousel-nav-btn"
            aria-label="Next features"
            disabled={!canNext}
            onClick={() => scrollByCard(1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
