import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Uirapuru Analytics - Dashboard Educacional',
  description: 'Sistema de análise de avaliações institucionais do Colégio Uirapuru',
  keywords: ['educação', 'analytics', 'dashboard', 'uirapuru', 'avaliações'],
  authors: [{ name: 'Henrique Queridão' }],
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/logo-uirapuru.png', type: 'image/png' }
    ],
    apple: '/logo-uirapuru.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  )
}
