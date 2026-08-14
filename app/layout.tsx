import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClipParty',
  description: 'No app — just a room code. Watch clips together, laugh battle for the win.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body bg-bg text-ink min-h-screen antialiased">{children}</body>
    </html>
  );
}
