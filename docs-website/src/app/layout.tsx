import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';
import './globals.css';
import '@ds/optima/tokens.css';
import '@ds/optima/utilities.css';

export const metadata: Metadata = {
  title: 'Optima CLI',
  description: 'Create benchmarks, launch runs and read results on Artificial Analysis Optima from the terminal.',
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" data-ds-root="">
      <body>{children}</body>
    </html>
  );
}
