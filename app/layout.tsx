import './globals.css'
import type { Metadata } from 'next'
import { Inter, Nunito } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

export const metadata: Metadata = {
  title: 'Stride — Turn your money into a game',
  description: 'Stride is a playful wealth game where you climb your Wealth Tower with tiny daily money actions.',
  metadataBase: new URL('https://example.com'),
  themeColor: '#7c6ff0',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable}`}>
      <body className="bg-bg text-fg">{children}</body>
    </html>
  )
}
