import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';

/**
 * Matches reactdrops.dev's section-entrance.js module 1:1:
 * Uses IntersectionObserver (threshold: 0.15, rootMargin: '0px 0px -8% 0px')
 * and GSAP fromTo({ y: 32, autoAlpha: 0 } -> { y: 0, autoAlpha: 1, duration: 1, delay: 0.18, stagger: 0.1, ease: 'expo.out' }).
 */
export function useSectionEntrance(
  containerRef: RefObject<HTMLElement | null>,
  scrollRootRef?: RefObject<HTMLElement | null>,
  ready = true
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !ready) return;

    const items = container.querySelectorAll<HTMLElement>('[data-entry-item]');
    if (!items.length) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || typeof IntersectionObserver === 'undefined') {
      gsap.set(items, { y: 0, autoAlpha: 1 });
      return;
    }

    const tween = gsap.fromTo(
      items,
      { y: 32, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        delay: 0.18,
        stagger: 0.1,
        ease: 'expo.out',
        paused: true,
      }
    );

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      observer.disconnect();
      tween.play();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
        }
      },
      {
        root: scrollRootRef?.current ?? container.closest('.page-reveal-surface'),
        threshold: 0.15,
        rootMargin: '0px 0px -8% 0px',
      }
    );

    const target = container.querySelector('h2, [data-entry-item]') ?? container;
    observer.observe(target);

    const onChange = () => {
      if (mq.matches) {
        played = true;
        observer.disconnect();
        tween.progress(1).pause();
      }
    };
    mq.addEventListener('change', onChange);

    return () => {
      observer.disconnect();
      mq.removeEventListener('change', onChange);
      tween.revert();
    };
  }, [containerRef, scrollRootRef, ready]);
}
