import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/app/(auth)/AuthShell'
import { LoginForm } from '@/app/(auth)/login/LoginForm'
import {
  getCurrentUser,
  getRoleHomePath,
  isGoogleAuthConfigured,
} from '@/lib/rbac'

export default async function LoginPage() {
  const user = await getCurrentUser()
  if (user) {
    redirect(getRoleHomePath(user.role))
  }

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
        <LoginForm googleEnabled={isGoogleAuthConfigured()} />
      </Suspense>
    </AuthShell>
  )
}
