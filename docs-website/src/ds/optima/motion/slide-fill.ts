import type { ForwardedRef } from 'react';

export type FillSide = 'left' | 'right';

export function entrySide(clientX: number, rect: { left: number; width: number }): FillSide {
  return clientX - rect.left < rect.width / 2 ? 'left' : 'right';
}

type FillFace = { getAnimations(): ArrayLike<unknown> };
type PointerListener = (event: PointerEvent) => void;
type FillHost<F extends FillFace> = Pick<HTMLElement, 'dataset'> & {
  getBoundingClientRect(): { left: number; width: number };
  querySelector(selectors: string): F | null;
  addEventListener(type: 'pointerenter' | 'pointerleave', listener: PointerListener): void;
  removeEventListener(type: 'pointerenter' | 'pointerleave', listener: PointerListener): void;
};

export function commitFillStyle(fill: Element) {
  getComputedStyle(fill).getPropertyValue('clip-path');
}

export function bindFill<F extends FillFace>(el: FillHost<F>, commitStyle: (fill: F) => void): () => void {
  let inside = false;
  let frame = 0;
  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    inside = true;
    const side = entrySide(event.clientX, el.getBoundingClientRect());
    const fill = el.querySelector(':scope > [data-face="fill"]');
    if (fill != null && side !== (el.dataset.side ?? 'left') && fill.getAnimations().length === 0) {
      el.dataset.instant = '';
      el.dataset.side = side;
      commitStyle(fill);
    }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      delete el.dataset.instant;
      if (inside) el.dataset.hover = '';
    });
  };
  const leave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    inside = false;
    delete el.dataset.hover;
  };
  el.addEventListener('pointerenter', enter);
  el.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame);
    el.removeEventListener('pointerenter', enter);
    el.removeEventListener('pointerleave', leave);
  };
}

export function fillRef<T extends HTMLElement>(
  forwarded: ForwardedRef<T>,
  bind: (node: T | null) => void,
  filled: boolean
): (node: T | null) => void {
  return (node) => {
    if (typeof forwarded === 'function') forwarded(node);
    else if (forwarded != null) forwarded.current = node;
    if (node != null) bind(filled ? node : null);
  };
}
