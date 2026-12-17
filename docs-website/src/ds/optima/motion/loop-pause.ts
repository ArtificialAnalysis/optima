const tracked = new Map<Element, boolean>();
let observer: IntersectionObserver | null = null;

function apply(element: Element) {
  const paused = document.visibilityState === 'hidden' || tracked.get(element) === false;
  for (const node of [element, ...element.querySelectorAll('[data-ds-loop]')]) {
    if (node instanceof HTMLElement || node instanceof SVGElement)
      node.style.animationPlayState = paused ? 'paused' : '';
  }
}

function applyAll() {
  for (const element of tracked.keys()) apply(element);
}

export function pauseLoopWhenHidden(element: Element | null): (() => void) | undefined {
  if (element == null || typeof IntersectionObserver === 'undefined') return undefined;
  if (observer == null) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!tracked.has(entry.target)) continue;
        tracked.set(entry.target, entry.isIntersecting);
        apply(entry.target);
      }
    });
    document.addEventListener('visibilitychange', applyAll);
  }
  tracked.set(element, true);
  observer.observe(element);
  apply(element);
  return () => {
    observer?.unobserve(element);
    tracked.delete(element);
    if (tracked.size > 0) return;
    observer?.disconnect();
    observer = null;
    document.removeEventListener('visibilitychange', applyAll);
  };
}
