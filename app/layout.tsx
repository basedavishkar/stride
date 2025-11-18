import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Inter, Nunito } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

export const metadata: Metadata = {
  title: 'Stride Buffer Check — 30-day cash buffer coach',
  description: 'Stride runs a daily buffer check on your cash, simulates your next 30 days, and tells you one concrete move to stay above fees.',
  metadataBase: new URL('https://example.com'),
}

export const viewport: Viewport = {
  themeColor: '#7c6ff0',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable}`}>
      <body className="bg-bg text-fg">{children}</body>
    </html>
  )
}
