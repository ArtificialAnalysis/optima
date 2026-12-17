'use client';

import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import styles from './segmented-control.module.css';
import { cn } from './cn';
import { selectedInset, stepOption } from './segmented';

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
  'aria-label'?: string;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T | null;
  onValueChange: (value: T, byPointer: boolean) => void;
  onReselect?: (value: T) => void;
  'aria-label': string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  wrap?: boolean;
  commitOnArrow?: boolean;
  disabled?: boolean;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  onReselect,
  size = 'sm',
  wrap = false,
  commitOnArrow = true,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const selected = options.findIndex((option) => option.value === value);
  const enabled = options.map((option) => !disabled && !option.disabled);
  const tabStop = selected >= 0 ? selected : enabled.indexOf(true);
  const optionsKey = options.map((option) => option.value).join('\u0000');

  useLayoutEffect(() => {
    const list = listRef.current;
    const overlay = overlayRef.current;
    if (list == null || overlay == null) return;
    const place = () => {
      const item = list.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
      if (item == null) {
        overlay.dataset.empty = '';
        return;
      }
      delete overlay.dataset.empty;
      overlay.style.clipPath = selectedInset(
        { left: item.offsetLeft, top: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight },
        { width: list.clientWidth, height: list.clientHeight }
      );
    };
    place();
    const frame = requestAnimationFrame(() => (overlay.dataset.ready = ''));
    const resize = new ResizeObserver(place);
    resize.observe(list);
    for (const item of list.querySelectorAll('[role="radio"]')) resize.observe(item);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [selected, optionsKey]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const radios = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
    const focused = radios.indexOf(event.target as HTMLElement);
    const from = focused >= 0 ? focused : tabStop < 0 ? 0 : tabStop;
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? stepOption(enabled, from, 1)
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? stepOption(enabled, from, -1)
          : event.key === 'Home'
            ? enabled.indexOf(true)
            : event.key === 'End'
              ? enabled.lastIndexOf(true)
              : null;
    if (next == null || next < 0) return;
    event.preventDefault();
    event.stopPropagation();
    rootRef.current?.setAttribute('data-kbd', '');
    radios[next]?.focus();
    if (commitOnArrow && next !== selected) onValueChange(options[next]!.value, false);
  };

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      data-size={size}
      data-wrap={wrap ? '' : undefined}
      className={cn(styles.root, className)}
      onKeyDown={onKeyDown}
      onPointerDown={() => rootRef.current?.removeAttribute('data-kbd')}
    >
      <div ref={listRef} className={styles.list}>
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={index === selected}
            aria-label={option['aria-label']}
            title={option.title}
            tabIndex={index === tabStop ? 0 : -1}
            disabled={!enabled[index]}
            className={styles.item}
            onClick={(event) => {
              if (index !== selected) onValueChange(option.value, event.detail > 0);
              else onReselect?.(option.value);
            }}
          >
            {option.label}
          </button>
        ))}
        <div ref={overlayRef} aria-hidden className={styles.overlay}>
          {options.map((option) => (
            <span key={option.value} className={styles.item}>
              {option.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
