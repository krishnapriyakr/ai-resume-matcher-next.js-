import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/rbac'
import { DashboardShell } from '@/app/components/DashboardShell'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
      }}
    >
      {children}
    </DashboardShell>
  )
}
