import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Animates page header, staggered cards, progress bars, and numeric counters
 * inside `scopeRef` whenever `deps` change. Automatically cleans up via gsap.context().
 */
export function usePageGsap(scopeRef, deps = []) {
  useEffect(() => {
    const el = scopeRef?.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const headers = el.querySelectorAll('.gsap-header');
      if (headers.length) {
        gsap.from(headers, {
          y: -16,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      const cards = el.querySelectorAll('.gsap-card');
      if (cards.length) {
        gsap.from(cards, {
          y: 22,
          opacity: 0,
          scale: 0.98,
          duration: 0.5,
          stagger: 0.06,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      const bars = el.querySelectorAll('.gsap-bar');
      if (bars.length) {
        gsap.from(bars, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.8,
          stagger: 0.06,
          delay: 0.2,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      }

      const counters = el.querySelectorAll('.gsap-count');
      counters.forEach((node) => {
        const target = parseFloat(node.dataset.target || '0');
        const suffix = node.dataset.suffix || '';
        const prefix = node.dataset.prefix || '';
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 0.9,
          delay: 0.15,
          ease: 'power2.out',
          onUpdate: () => {
            node.textContent = `${prefix}${Math.round(obj.val)}${suffix}`;
          },
        });
      });
    }, scopeRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };

