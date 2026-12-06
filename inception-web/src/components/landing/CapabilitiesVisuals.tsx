import type { CSSProperties } from 'react';

export type CapabilityVisualType = 'timetable' | 'tasks' | 'flashcards' | 'focus';

const BAR_ORIGIN = { transformOrigin: '40px 50%' } as CSSProperties;

/** 01 Weekly Timetable: staggered horizontal block bars animated strictly via transform & opacity */
function TimetableVisual() {
  return (
    <svg viewBox="0 0 200 160" className="w-full h-full" aria-hidden="true">
      <rect x="30" y="20" width="140" height="120" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x="40"
          y={35 + i * 16}
          width="120"
          height="10"
          rx="2"
          fill="currentColor"
          className="opt-bar-pulse"
          style={{ ...BAR_ORIGIN, animationDelay: `${i * 0.15}s` }}
        />
      ))}
      <circle cx="100" cy="154" r="3" fill="currentColor" className="opt-dot-pulse" />
    </svg>
  );
}

/** 02 Academic Tasks: central ranking node connected to 6 priority nodes */
function TasksNetworkVisual() {
  return (
    <svg viewBox="0 0 200 160" className="w-full h-full" aria-hidden="true">
      <circle
        cx="100"
        cy="80"
        r="34"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        className="opt-ring-pulse"
        style={{ transformOrigin: '100px 80px' }}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = i * 60 * (Math.PI / 180);
        const radius = 50;
        const nx = 100 + Math.cos(angle) * radius;
        const ny = 80 + Math.sin(angle) * radius;
        return (
          <g key={i}>
            <line
              x1="100"
              y1="80"
              x2={nx}
              y2={ny}
              stroke="currentColor"
              strokeWidth="1"
              className="opt-node-fade"
              style={{ animationDelay: `${i * 0.25}s` }}
            />
            <circle
              cx={nx}
              cy={ny}
              r="6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="opt-node-scale"
              style={{ transformOrigin: `${nx}px ${ny}px`, animationDelay: `${i * 0.25}s` }}
            />
          </g>
        );
      })}
      <circle
        cx="100"
        cy="80"
        r="12"
        fill="currentColor"
        className="opt-core-pulse"
        style={{ transformOrigin: '100px 80px' }}
      />
    </svg>
  );
}

/** 03 Active Recall & Notes: stacked monochrome flashcard deck */
function FlashcardsStackVisual() {
  return (
    <svg viewBox="0 0 200 160" className="w-full h-full" aria-hidden="true">
      {/* Back deck card */}
      <g className="opt-card-back" style={{ transformOrigin: '100px 80px' }}>
        <rect
          x="52"
          y="22"
          width="104"
          height="78"
          rx="6"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.38"
        />
      </g>
      {/* Middle deck card */}
      <g className="opt-card-mid" style={{ transformOrigin: '100px 80px' }}>
        <rect
          x="44"
          y="32"
          width="108"
          height="82"
          rx="6"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="1.75"
          opacity="0.68"
        />
      </g>
      {/* Front active flashcard */}
      <g className="opt-card-front" style={{ transformOrigin: '100px 84px' }}>
        <rect
          x="36"
          y="44"
          width="116"
          height="86"
          rx="6"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <line x1="50" y1="64" x2="72" y2="64" stroke="currentColor" strokeWidth="2" opacity="0.45" />
        <line x1="50" y1="84" x2="132" y2="84" stroke="currentColor" strokeWidth="2.2" />
        <line x1="50" y1="98" x2="114" y2="98" stroke="currentColor" strokeWidth="2" opacity="0.55" />
        <circle cx="136" cy="64" r="3.5" fill="currentColor" className="opt-dot-pulse" />
      </g>
    </svg>
  );
}

/** 04 Focus Timer & Soundscapes: concentric timer halo + 5 acoustic level bars */
function FocusSoundVisual() {
  const heights = [18, 34, 44, 30, 20];
  return (
    <svg viewBox="0 0 200 160" className="w-full h-full" aria-hidden="true">
      <circle
        cx="100"
        cy="80"
        r="54"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.22"
        className="opt-ring-pulse"
        style={{ transformOrigin: '100px 80px' }}
      />
      <circle cx="100" cy="80" r="42" fill="none" stroke="currentColor" strokeWidth="2" />
      {heights.map((h, i) => {
        const x = 76 + i * 11;
        const y = 80 - h / 2;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="5"
            height={h}
            rx="2.5"
            fill="currentColor"
            className="opt-eq-bar"
            style={{ transformOrigin: `${x + 2.5}px 80px`, animationDelay: `${i * 0.14}s` }}
          />
        );
      })}
    </svg>
  );
}

export function CapabilityVisual({ type }: { type: CapabilityVisualType }) {
  switch (type) {
    case 'timetable':
      return <TimetableVisual />;
    case 'tasks':
      return <TasksNetworkVisual />;
    case 'flashcards':
      return <FlashcardsStackVisual />;
    case 'focus':
    default:
      return <FocusSoundVisual />;
  }
}
