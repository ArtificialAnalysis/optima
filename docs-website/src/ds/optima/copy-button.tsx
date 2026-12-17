'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { Button, type ButtonProps } from './button';
import styles from './copy-button.module.css';
import { cn } from './cn';
import { useCopy, type CopyFailure } from './useCopy';
import hidden from './visually-hidden.module.css';

export type CopyButtonProps = Omit<ButtonProps, 'onClick' | 'children' | 'pending' | 'icon' | 'asChild'> & {
  text: string | (() => string);
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  failure?: CopyFailure;
  onCopied?: () => void;
};

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  iconOnly = false,
  failure,
  onCopied,
  variant = 'secondary',
  size = 'sm',
  fill = false,
  className,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useCopy(failure);
  return (
    <>
      <Button
        {...props}
        variant={variant}
        size={size}
        fill={fill}
        data-copied={copied ? '' : undefined}
        title={iconOnly ? label : undefined}
        className={cn(styles.root, className)}
        onClick={async () => {
          if (await copy(typeof text === 'function' ? text() : text)) onCopied?.();
        }}
      >
        <span className={styles.swap}>
          <span className={styles.idle}>
            <CopyIcon aria-hidden />
            {iconOnly ? <span className={hidden.srOnly}>{label}</span> : label}
          </span>
          <span aria-hidden className={styles.done}>
            <CheckIcon aria-hidden />
            {!iconOnly && copiedLabel}
          </span>
        </span>
      </Button>
      <span role="status" className={hidden.srOnly}>
        {copied ? `${copiedLabel} to the clipboard` : ''}
      </span>
    </>
  );
}
