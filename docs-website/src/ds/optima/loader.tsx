'use client';

import { cn } from './cn';
import styles from './loader.module.css';
import { pauseLoopWhenHidden } from './motion/loop-pause';
import hidden from './visually-hidden.module.css';

type LoaderProps = { size?: 'sm' | 'md'; label?: string; className?: string };

export function Loader({ size = 'md', label = 'Loading', className }: LoaderProps) {
  return (
    <span ref={pauseLoopWhenHidden} role="status" className={cn(styles.loader, className)}>
      <span className={hidden.srOnly}>{label}</span>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          aria-hidden
          data-ds-loop=""
          className={cn(styles[size], styles.square)}
          style={{ animationDelay: `calc(var(--ds-duration-slow) * ${index})` }}
        />
      ))}
    </span>
  );
}

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';
export type SpinnerTone = 'accent' | 'current';

const RING_SIZE: Record<SpinnerSize, string | undefined> = {
  xs: styles.ringXs,
  sm: styles.ringSm,
  md: styles.ringMd,
  lg: styles.ringLg,
};

type RingSpinnerProps = { size?: SpinnerSize; tone?: SpinnerTone; label?: string; className?: string };

export function RingSpinner({ size = 'xs', tone = 'accent', label, className }: RingSpinnerProps) {
  return (
    <svg
      ref={pauseLoopWhenHidden}
      viewBox="0 0 12 12"
      fill="none"
      role={label == null ? undefined : 'img'}
      aria-label={label}
      aria-hidden={label == null ? true : undefined}
      className={cn(styles.ring, RING_SIZE[size], tone === 'accent' && styles.accent, className)}
    >
      <circle cx="6" cy="6" r="4.75" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M6 1.25a4.75 4.75 0 0 1 0 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
