import * as React from 'react';
import type { LucideProps } from 'lucide-react';

export const OPTIMA_ICON_PATH =
  'M12.2504 6.53767e-06L6.12518 6.14944L2.48451e-07 6.14944L4.96256e-07 12.2829L9.18778 12.2829L15.313 6.14944L18.3915 6.14945L18.3915 9.81502e-06L12.2504 6.53767e-06Z';

export const OptimaIcon = React.forwardRef<SVGSVGElement, Omit<LucideProps, 'ref' | 'absoluteStrokeWidth'>>(
  function OptimaIcon({ color = 'currentColor', size, ...props }, forwardedRef) {
    return (
      <svg
        width={size ?? 19}
        height={size ?? 13}
        viewBox="0 0 19 13"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
        ref={forwardedRef}
      >
        <path d={OPTIMA_ICON_PATH} fill={color} />
      </svg>
    );
  }
);
