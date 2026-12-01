import { useEffect } from 'react';

// CSS anchor positioning keeps the panel under its trigger where the browser has it.
// Elsewhere (Firefox today) the few lines in place() do the same job.
const ANCHORED = typeof CSS !== 'undefined' && CSS.supports('position-area: block-end');
const isSheet = (el) => el.classList.contains('popup--sheet') && window.matchMedia('(max-width: 640px)').matches;

function place(el, trigger) {
  if (!trigger || isSheet(el)) return el.removeAttribute('style');
  const rect = trigger.getBoundingClientRect();
  Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', minWidth: `${rect.width}px` });
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - el.offsetWidth - 8));
  const fitsBelow = rect.bottom + 8 + el.offsetHeight <= window.innerHeight || rect.top - 8 - el.offsetHeight < 0;
  el.style.left = `${left}px`;
  el.style.top = `${fitsBelow ? rect.bottom + 8 : rect.top - 8 - el.offsetHeight}px`;
}

// A panel in the top layer (Popover API): light dismiss, Escape and focus return come from the browser.
// `ref` is the popover element, `trigger` a ref to the button it hangs from.
export default function Popup({ ref, id, trigger, anchorName, onOpenChange, className = '', children, ...rest }) {
  useEffect(() => {
    const el = ref.current;
    const close = () => el.hidePopover();
    const onToggle = (event) => {
      const open = event.newState === 'open';
      if (!ANCHORED) {
        if (open) place(el, trigger.current);
        // A fixed panel would drift away from its trigger on scroll, so it closes instead.
        window[open ? 'addEventListener' : 'removeEventListener']('scroll', close, { passive: true });
        window[open ? 'addEventListener' : 'removeEventListener']('resize', close);
      }
      onOpenChange?.(open);
    };
    el.addEventListener('toggle', onToggle);
    return () => {
      el.removeEventListener('toggle', onToggle);
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
    };
  }, [ref, trigger, onOpenChange]);

  return (
    <div ref={ref} id={id} popover="auto" className={`popup ${className}`} style={ANCHORED ? { positionAnchor: anchorName } : undefined} {...rest}>
      {children}
    </div>
  );
}
