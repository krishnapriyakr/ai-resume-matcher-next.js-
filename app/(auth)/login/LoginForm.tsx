'use client'

import { useEffect, useRef, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Button } from '@/app/components/ui/Button'
import { GoogleButton } from '@/app/components/ui/GoogleButton'
import { Input } from '@/app/components/ui/Input'

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  AccessDenied: 'Sign-in was denied. Please use a verified email account.',
  OAuthAccountNotLinked: 'This email is already registered with another sign-in method.',
  OAuthSignin: 'Could not start Google sign-in. Please try again.',
  OAuthCallback: 'Google sign-in failed during callback. Please try again.',
  Configuration: 'Authentication provider is not properly configured.',
  CredentialsSignin: 'Invalid email or password.',
}

function sanitizeCallback(raw: string | null): string {
  if (!raw) return '/dashboard'
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/dashboard'
  }
  return trimmed
}

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = sanitizeCallback(searchParams.get('callbackUrl'))
  const errorCode = searchParams.get('error')
  const shownErrorRef = useRef<string | null>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  useEffect(() => {
    if (errorCode && shownErrorRef.current !== errorCode) {
      shownErrorRef.current = errorCode
      toast.error(AUTH_ERROR_MESSAGES[errorCode] || 'Authentication failed. Please try again.')
    }
  }, [errorCode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: { email?: string; password?: string } = {}
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!formData.password) newErrors.password = 'Password is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    try {
      const result = await signIn('credentials', {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        redirect: false,
        callbackUrl,
      })

      if (result?.error) {
        toast.error('Invalid email or password')
      } else {
        toast.success('Welcome back')
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="animate-rise">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
        Sign in
      </p>
      <h2 className="mt-2 font-serif text-[32px] font-semibold leading-tight tracking-[-0.03em] text-ink">
        Access your workspace
      </h2>
      <p className="mt-2 text-[14px] text-ink-muted">
        Sign in as a Candidate, HR recruiter, or Administrator.
      </p>

      <div className="mt-7">
        <GoogleButton enabled={googleEnabled} callbackUrl={callbackUrl} />
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-rule" />
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-faint">
          or with email
        </span>
        <span className="h-px flex-1 bg-rule" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@company.com"
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="Enter your password"
        />
        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          Sign in
          {!isLoading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      <p className="mt-7 border-t border-rule pt-6 text-center text-[13.5px] text-ink-muted">
        New candidate?{' '}
        <Link
          href="/register"
          className="font-semibold text-accent underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
