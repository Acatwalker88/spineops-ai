import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SpineOps AI | Robot-Ready Digital Twin OS',
  description: 'A Vercel and Aurora PostgreSQL B2B app that turns warehouse movement data into bottleneck insights and automation ROI scenarios.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
