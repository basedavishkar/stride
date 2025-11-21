
import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Inter, Nunito } from 'next/font/google'
import { FeedbackWidget } from '@/components/ui/FeedbackWidget';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: 'Stride | Your Personal CFO',
  description: 'The first AI-powered financial architect. Outsource your anxiety, build your wealth.',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'Stride | Wealth Architecture',
    description: 'Stop guessing. Start building.',
    url: 'https://stride.app',
    siteName: 'Stride',
    images: [
      {
        url: 'https://stride.app/og-image.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#f6c65b',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${nunito.variable} bg-bg text-fg font-sans antialiased`}>
        {children}
        <FeedbackWidget />
      </body>
    </html>
  )
}
