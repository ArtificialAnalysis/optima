'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { COPIED_HOLD_MS, writeClipboard } from './clipboard';
import { dsToast } from './toast';

export type CopyFailure = { title: string; description?: string };

const FAILURE: CopyFailure = { title: 'Couldn’t copy', description: 'Select the text and copy it instead.' };

export function useCopy(failure: CopyFailure = FAILURE) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const { title, description } = failure;
  const copy = useCallback(
    async (text: string) => {
      const ok = await writeClipboard(text, typeof navigator === 'undefined' ? undefined : navigator.clipboard);
      if (!ok) {
        dsToast.error(title, { description });
        return false;
      }
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_HOLD_MS);
      return true;
    },
    [title, description]
  );
  return { copied, copy };
}
