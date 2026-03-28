import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'KOL Contract Radar',
  description: 'Telegram contract mention dashboard across curated KOL channels.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
