import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Stockky 2 - Ultimate Trading Simulator',
  description: 'The ultimate stock market simulation game. Trade 50+ stocks, survive market crashes, unlock achievements, and become a trading legend.',
  applicationName: 'Stockky 2',
  referrer: 'no-referrer',
  robots: { index: false, follow: false, nocache: true },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
