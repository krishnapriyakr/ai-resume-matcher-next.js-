import type { Metadata } from 'next'
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700'],
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-instrument',
  weight: ['400'],
  style: ['normal', 'italic'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'AI Resume Matcher — Precision Talent Intelligence',
  description:
    'Editorial-grade resume parsing, structured skill extraction, and AI-powered candidate-to-role matching.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-paper text-ink antialiased" suppressHydrationWarning>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3600,
            style: {
              background: '#141413',
              color: '#f7f5f0',
              border: '1px solid #2b2a27',
              borderRadius: '10px',
              fontSize: '13px',
              padding: '10px 14px',
            },
            success: {
              iconTheme: {
                primary: '#5eb8a9',
                secondary: '#141413',
              },
            },
            error: {
              iconTheme: {
                primary: '#e57373',
                secondary: '#141413',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
