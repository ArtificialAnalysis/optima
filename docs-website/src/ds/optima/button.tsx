'use client';

import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Slot } from '@radix-ui/react-slot';
import styles from './button.module.css';
import { cn } from './cn';
import { RingSpinner, type SpinnerSize } from './loader';
import { bindFill, commitFillStyle, fillRef } from './motion/slide-fill';
import { BUTTON_SPINNER, useDelayedFlag } from './motion/useDelayedFlag';

export type ButtonVariant = 'primary' | 'tint' | 'secondary' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const SPINNER_SIZE: Record<ButtonSize, SpinnerSize> = { sm: 'sm', md: 'md', lg: 'md' };

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fill?: boolean;
  press?: boolean;
  pending?: boolean;
  pendingInPlace?: boolean;
  spinnerAtOnce?: boolean;
  icon?: ReactNode;
  asChild?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    fill,
    press = true,
    pending = false,
    pendingInPlace = false,
    spinnerAtOnce = false,
    icon,
    asChild = false,
    className,
    children,
    onClick,
    ...props
  },
  ref
) {
  const filled =
    (variant === 'primary' || variant === 'tint' || variant === 'secondary') && (fill ?? variant !== 'secondary');
  const spinnerDue = useDelayedFlag(pending, BUTTON_SPINNER);
  const spinning = pending && (spinnerAtOnce || spinnerDue);
  const binding = useRef<{ node: HTMLElement; unbind: () => void } | null>(null);
  const bindTo = useCallback((node: HTMLElement | null) => {
    if (binding.current?.node === node) return;
    binding.current?.unbind();
    binding.current = node == null ? null : { node, unbind: bindFill(node, commitFillStyle) };
  }, []);
  const setRef = useCallback(
    (node: HTMLButtonElement | null) => fillRef(ref, bindTo, filled)(node),
    [ref, bindTo, filled]
  );
  useEffect(() => () => bindTo(null), [bindTo]);

  const content = (label: ReactNode) => (
    <>
      {icon != null && <span className={styles.icon}>{icon}</span>}
      {label}
    </>
  );
  const faces = (label: ReactNode) => (
    <>
      <span data-face="label" className={styles.label}>
        {content(label)}
      </span>
      {filled && (
        <span data-face="fill" aria-hidden className={styles.fill}>
          {content(label)}
        </span>
      )}
      {spinning && (
        <span aria-hidden className={styles.spinner}>
          <RingSpinner size={SPINNER_SIZE[size]} tone="current" />
        </span>
      )}
    </>
  );

  const rootProps = {
    ...props,
    ref: setRef,
    className: cn(styles.root, className),
    'data-variant': variant,
    'data-size': size,
    'data-fill': filled ? '' : undefined,
    'data-no-press': press ? undefined : '',
    'data-icon': icon != null ? '' : undefined,
    'data-pending': pending ? '' : undefined,
    'data-in-place': pendingInPlace ? '' : undefined,
    'data-spinning': spinning ? '' : undefined,
    'aria-busy': pending || undefined,
    'aria-disabled': pending || props['aria-disabled'] || undefined,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (pending) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
  };

  if (asChild) {
    const child = Children.only(children);
    if (!isValidElement<{ children?: ReactNode }>(child)) return null;
    return <Slot {...rootProps}>{cloneElement(child, undefined, faces(child.props.children))}</Slot>;
  }
  return (
    <button type="button" {...rootProps}>
      {faces(children)}
    </button>
  );
});
