import { redirect } from 'next/navigation'
import { AuthShell } from '@/app/(auth)/AuthShell'
import { RegisterForm } from '@/app/(auth)/register/RegisterForm'
import {
  getCurrentUser,
  getRoleHomePath,
  isGoogleAuthConfigured,
} from '@/lib/rbac'

export default async function RegisterPage() {
  const user = await getCurrentUser()
  if (user) {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <AuthShell
      eyebrow="Candidate Onboarding"
      heading="Build a profile that stands out."
      subheading="Create your candidate account to upload resumes into a private vault, run AI parsing, and prepare for intelligent role matching."
    >
      <RegisterForm googleEnabled={isGoogleAuthConfigured()} />
    </AuthShell>
  )
}
