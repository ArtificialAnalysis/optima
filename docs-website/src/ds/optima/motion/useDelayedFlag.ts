'use client';

import { useEffect, useState } from 'react';

export const DELAY_INDICATOR_MS = 400;
export const MIN_INDICATOR_MS = 300;
export const DELAY_HINT_MS = 100;

export type DelayedFlagTiming = { delay: number; minDuration: number };

export const INDICATOR: DelayedFlagTiming = { delay: DELAY_INDICATOR_MS, minDuration: MIN_INDICATOR_MS };
export const INLINE_HINT: DelayedFlagTiming = { delay: DELAY_HINT_MS, minDuration: 0 };
export const BUTTON_SPINNER: DelayedFlagTiming = { delay: 1000, minDuration: 0 };

export type DelayedFlagStep = { to: boolean; wait: number };

export function delayedFlagStep(
  active: boolean,
  shown: boolean,
  shownFor: number,
  timing: DelayedFlagTiming
): DelayedFlagStep | null {
  if (active && !shown) return { to: true, wait: timing.delay };
  if (!active && shown) return { to: false, wait: Math.max(0, timing.minDuration - shownFor) };
  return null;
}

export type DelayedFlagClock = {
  now: () => number;
  setTimeout: (run: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
};

const browserClock: DelayedFlagClock = {
  now: () => performance.now(),
  setTimeout: (run, ms) => window.setTimeout(run, ms),
  clearTimeout: (handle) => window.clearTimeout(handle as number),
};

export function createDelayedFlag(
  timing: DelayedFlagTiming,
  onChange: (shown: boolean) => void,
  clock: DelayedFlagClock = browserClock
) {
  let active = false;
  let shown = false;
  let shownAt = 0;
  let handle: unknown = null;
  const settle = () => {
    if (handle != null) clock.clearTimeout(handle);
    handle = null;
    const step = delayedFlagStep(active, shown, clock.now() - shownAt, timing);
    if (step == null) return;
    handle = clock.setTimeout(() => {
      handle = null;
      shown = step.to;
      if (shown) shownAt = clock.now();
      onChange(shown);
      settle();
    }, step.wait);
  };
  return {
    set(next: boolean) {
      if (next === active) return;
      active = next;
      settle();
    },
    dispose() {
      if (handle != null) clock.clearTimeout(handle);
      handle = null;
      active = false;
    },
  };
}

export function useDelayedFlag(active: boolean, timing: DelayedFlagTiming = INDICATOR): boolean {
  const [shown, setShown] = useState(false);
  const [flag] = useState(() => createDelayedFlag(timing, setShown));
  useEffect(() => () => flag.dispose(), [flag]);
  useEffect(() => flag.set(active), [flag, active]);
  return shown;
}
