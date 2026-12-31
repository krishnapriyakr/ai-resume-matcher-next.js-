import type { Metadata } from 'next'
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700'],
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-plex-mono',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'AI Resume Matcher — Precision Talent Intelligence',
  description:
    'Modern AI resume parsing, structured skill extraction, and role-governed candidate-to-role matching.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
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
              fontFamily: 'var(--font-sans)',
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
