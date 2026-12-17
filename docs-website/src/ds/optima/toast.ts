import { toast as sonner, type ExternalToast } from 'sonner';
import './toast.css';

const V2: ExternalToast = { position: 'bottom-left', className: 'ds-toast' };
const ROUTINE_MS = 4000;

type Options = Pick<ExternalToast, 'description' | 'action' | 'id' | 'duration'>;

export const dsToast = {
  success: (title: string, options?: Options) => sonner.success(title, { ...V2, duration: ROUTINE_MS, ...options }),
  message: (title: string, options?: Options) => sonner(title, { ...V2, duration: ROUTINE_MS, ...options }),
  error: (title: string, options?: Options) =>
    sonner.error(title, { ...V2, duration: Number.POSITIVE_INFINITY, closeButton: true, ...options }),
  dismiss: (id: string) => sonner.dismiss(id),
};
