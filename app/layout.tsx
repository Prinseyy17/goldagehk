import type { Metadata } from 'next';
import './globals.css';
import './revamp.css';

export const metadata: Metadata = {
  title: 'GoldAge HK | B2B Jewelry Manufacturer',
  description: 'International B2B jewelry manufacturing, private-label development and protected buyer catalogue access from Hong Kong.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
