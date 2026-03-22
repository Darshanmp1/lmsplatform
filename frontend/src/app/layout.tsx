import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LMS Platform - Learn at Your Pace',
  description: 'A modern video-based learning management system. Watch structured video courses, track your progress, and learn efficiently.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
