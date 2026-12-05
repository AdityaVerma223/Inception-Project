import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

interface SlidingPillTabsProps<T extends string> {
  items: readonly T[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

/**
 * Shared sliding-pill tablist for Study Hub category filters and Weekly Timetable day filters.
 * Animates a single indicator pill using transform + width measured via refs & ResizeObserver.
 */
export function SlidingPillTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
}: SlidingPillTabsProps<T>) {
  const barRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(() => {
    const activeEl = tabRefs.current[value];
    if (!activeEl) return;
    setPill({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items]);

  useEffect(() => {
    const bar = barRef.current;
    const activeEl = tabRefs.current[value];
    if (!bar) return;

    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    if (activeEl) ro.observe(activeEl);
    window.addEventListener('resize', measure, { passive: true });

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;

    if (nextIdx === null) return;
    e.preventDefault();
    const nextVal = items[nextIdx];
    onChange(nextVal);
    tabRefs.current[nextVal]?.focus();
  };

  return (
    <div ref={barRef} className="components-filter-bar" role="tablist" aria-label={ariaLabel}>
      <span
        className="components-filter-indicator"
        aria-hidden="true"
        style={{
          width: pill.width,
          transform: `translate3d(${pill.left}px, 0, 0)`,
          opacity: pill.ready ? 1 : 0,
        }}
      />
      {items.map((item, idx) => {
        const selected = value === item;
        return (
          <button
            key={item}
            ref={(el) => {
              tabRefs.current[item] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="components-filter-button"
            onClick={() => onChange(item)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
