'use client';

import { useRef } from 'react';
import styles from './indicator.module.css';
import { useIndicator } from './motion/useIndicator';

export function IndicatorBar({ selector }: { selector: string }) {
  const barRef = useRef<HTMLSpanElement>(null);
  useIndicator(barRef, selector);
  return <span ref={barRef} aria-hidden className={styles.bar} />;
}
