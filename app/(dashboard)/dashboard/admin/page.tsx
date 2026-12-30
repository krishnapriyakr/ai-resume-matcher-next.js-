import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminUsersPanel } from '@/app/components/AdminUsersPanel'

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  const currentUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, role: true },
  })

  if (!currentUser || currentUser.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const [users, resumeStats] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { resumes: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.resume.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ])

  const totalResumes = resumeStats.reduce((sum, g) => sum + g._count._all, 0)
  const parsedResumes =
    resumeStats.find((g) => g.status === 'COMPLETED')?._count._all ?? 0
  const hrCount = users.filter((u) => u.role === 'HR').length
  const candidateCount = users.filter((u) => u.role === 'USER').length

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }))

  const kpis = [
    { label: 'Total Accounts', value: users.length, meta: 'Across all roles' },
    { label: 'HR Reviewers', value: hrCount, meta: 'Provisioned seats' },
    { label: 'Candidates', value: candidateCount, meta: 'Registered talent' },
    {
      label: 'Parsed Resumes',
      value: `${parsedResumes}/${totalResumes}`,
      meta: 'AI extraction ratio',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="border-b border-rule pb-7">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
          System Governance
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,2.9rem)] leading-[1.05] text-ink">
          Admin Console
        </h1>
        <p className="mt-1.5 text-[14.5px] text-ink-muted">
          Signed in as <span className="font-medium text-ink">{currentUser.name}</span>.
          Manage accounts, provision HR access, and monitor platform ingestion.
        </p>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-paper-elevated lg:grid-cols-4 lg:divide-y-0">
        {kpis.map((item) => (
          <div key={item.label} className="p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              {item.label}
            </p>
            <p className="mt-2 font-serif text-[38px] leading-none text-ink">
              {item.value}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted">{item.meta}</p>
          </div>
        ))}
      </div>

      <AdminUsersPanel initialUsers={serializedUsers} />
    </div>
  )
}
