'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface GoogleButtonProps {
  enabled: boolean
  callbackUrl?: string
  label?: string
}

export function GoogleButton({
  enabled,
  callbackUrl = '/dashboard',
  label = 'Continue with Google',
}: GoogleButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleGoogleSignIn = async () => {
    if (!enabled) {
      toast.error(
        'Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local.'
      )
      return
    }

    setLoading(true)
    try {
      await signIn('google', { callbackUrl })
    } catch {
      toast.error('Unable to start Google sign-in. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        aria-disabled={!enabled}
        className={`flex w-full items-center justify-center gap-2.5 rounded-lg border px-4 py-2.5 text-[14px] font-medium transition-colors ${
          enabled
            ? 'cursor-pointer border-rule-strong bg-paper-elevated text-ink hover:border-ink/35 hover:bg-paper-muted'
            : 'cursor-not-allowed border-dashed border-rule-strong bg-paper/60 text-ink-muted'
        } disabled:opacity-60`}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.3a7.22 7.22 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
            />
          </svg>
        )}
        <span>{loading ? 'Redirecting to Google...' : label}</span>
      </button>

      {!enabled && (
        <p className="text-center text-[11.5px] text-ink-faint">
          Add <code className="font-mono">GOOGLE_CLIENT_ID</code> &amp;{' '}
          <code className="font-mono">GOOGLE_CLIENT_SECRET</code> to{' '}
          <code className="font-mono">.env.local</code> to enable Google OAuth.
        </p>
      )}
    </div>
  )
}
