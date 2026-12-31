import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import Header from '@/components/Header'
import PageTransition from '@/components/PageTransition'
import { profile } from '@/lib/content'
import { siteUrl } from '@/lib/meta'
import './globals.css'

const inter = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: profile.name, template: `%s | ${profile.name}` },
  description: profile.searchDescription,
}

export const viewport: Viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <a className="btn skip" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1} style={{ outline: 'none' }}><PageTransition>{children}</PageTransition></main>
      </body>
    </html>
  )
}
