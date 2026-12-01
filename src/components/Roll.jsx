import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// A number that rolls to its new value when it changes (prices, totals).
export default function Roll({ value, format = String, className, duration = 0.7 }) {
  const node = useRef(null);
  const shown = useRef(value);

  useEffect(() => {
    const el = node.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.current = value;
      el.textContent = format(value);
      return;
    }
    const state = { n: shown.current };
    el.textContent = format(Math.round(state.n));
    const tween = gsap.to(state, {
      n: value,
      duration,
      ease: 'expo.out',
      onUpdate: () => {
        shown.current = state.n;
        el.textContent = format(Math.round(state.n));
      },
    });
    return () => tween.kill();
  }, [value, format]);

  return (
    <span ref={node} className={className}>
      {format(Math.round(shown.current))}
    </span>
  );
}
