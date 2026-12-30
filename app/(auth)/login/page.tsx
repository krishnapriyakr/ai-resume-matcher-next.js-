'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { AuthShell } from '@/app/(auth)/AuthShell'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'

  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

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
      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
        Sign in
      </p>
      <h2 className="mt-2 font-serif text-[38px] leading-tight text-ink">
        Access your workspace
      </h2>
      <p className="mt-2 text-[14px] text-ink-muted">
        Enter your credentials to continue to your dashboard.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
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
        New to AI Resume Matcher?{' '}
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Precision Talent Index"
      heading="Clarity for every hiring decision."
      subheading="Sign in as a candidate to manage parsed resumes, as HR to review talent pipelines, or as an admin to govern access."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-4 w-20 animate-pulse rounded bg-paper-muted" />
            <div className="h-10 w-64 animate-pulse rounded bg-paper-muted" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-paper-muted" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-paper-muted" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
