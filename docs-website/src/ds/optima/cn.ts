import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const STATUS = ['positive', 'negative', 'warning', 'info', 'neutral'];
const DURATIONS = ['instant', 'micro', 'fast', 'base', 'moderate', 'slow', 'expressive', 'progress', 'flash'];

const dsMerge = extendTailwindMerge<'ds-type'>({
  extend: {
    classGroups: {
      'ds-type': [
        { 'ds-type': ['title-28', 'heading-18', 'body-14', 'ui-13', 'label-12', 'caption-11', 'overline-10'] },
      ],
      'bg-color': [
        {
          'ds-bg': [
            ...['canvas', 'subtle', 'surface', 'raised', 'inset', 'hover', 'active', 'selected'],
            ...STATUS,
            ...STATUS.map((tone) => `${tone}-solid`),
            ...['action-primary', 'action-primary-hover', 'agent-tint', 'agent-hatch', 'skeleton', 'track'],
          ],
        },
      ],
      'text-color': [
        {
          'ds-text': [
            ...['default', 'muted', 'subtle', 'disabled', 'accent', 'on-accent', 'link'],
            ...STATUS,
            ...['action-primary', 'action-primary-hover'],
          ],
        },
      ],
      'border-color': [{ 'ds-border': ['subtle', 'default', 'strong', ...STATUS, 'focus', 'agent'] }],
      'ring-color': [{ 'ds-ring': ['focus'] }],
      'outline-color': [{ 'ds-outline': ['focus'] }],
      rounded: [{ 'ds-rounded': ['xs', 'sm', 'md', 'lg', 'xl', 'full'] }],
      shadow: [{ 'ds-shadow': ['raised', 'overlay', 'modal'] }],
      z: [{ 'ds-z': ['sticky', 'rail', 'overlay', 'modal', 'popover', 'toast', 'tooltip'] }],
      'min-h': [{ 'ds-min-h': ['4', '5', '6', '8', '10', '12', 'notice'] }],
      duration: [{ 'ds-duration': DURATIONS }],
      ease: [{ 'ds-ease': ['out', 'in-out', 'exit', 'expressive', 'spring'] }],
      delay: [{ 'ds-delay': ['micro', 'fast', 'base', 'moderate', 'slow'] }],
    },
    conflictingClassGroups: { 'ds-type': ['font-size', 'leading', 'font-family', 'tracking', 'text-transform'] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return dsMerge(clsx(inputs));
}
