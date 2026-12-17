'use client';

import { useLayoutEffect, type RefObject } from 'react';

const PICK_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter', ' ']);
const PICKED = ['data-state', 'data-open', 'aria-selected', 'aria-current'];

export function useIndicator(barRef: RefObject<HTMLElement | null>, selector: string) {
  useLayoutEffect(() => {
    const bar = barRef.current;
    const container = bar?.parentElement;
    if (bar == null || container == null) return;
    const resize = new ResizeObserver(() => place());
    const place = () => {
      const target = container.querySelector<HTMLElement>(selector);
      if (target == null) {
        bar.dataset.hidden = '';
        return;
      }
      resize.observe(target);
      delete bar.dataset.hidden;
      bar.style.translate = `${target.offsetLeft}px 0`;
      bar.style.scale = `${target.offsetWidth} 1`;
    };
    place();
    resize.observe(container);
    const frame = requestAnimationFrame(() => (bar.dataset.ready = ''));
    const mutation = new MutationObserver(place);
    mutation.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: PICKED });
    const onKey = (event: KeyboardEvent) => {
      if (PICK_KEYS.has(event.key)) container.dataset.kbd = '';
    };
    const onPointer = () => delete container.dataset.kbd;
    container.addEventListener('keydown', onKey);
    container.addEventListener('pointerdown', onPointer);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      container.removeEventListener('keydown', onKey);
      container.removeEventListener('pointerdown', onPointer);
    };
  }, [barRef, selector]);
}
