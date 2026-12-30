import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { Briefcase, CalendarClock, Sparkles, Users } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import { StatusBadge } from '@/app/components/ui/StatusBadge'

export default async function HRDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, role: true },
  })

  if (!user || (user.role !== 'HR' && user.role !== 'ADMIN')) {
    redirect('/dashboard')
  }

  const [candidateCount, resumeCount, parsedCount, recentResumes] =
    await Promise.all([
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.resume.count(),
      prisma.resume.count({ where: { status: 'COMPLETED' } }),
      prisma.resume.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ])

  const stats = [
    { label: 'Candidates', value: candidateCount, meta: 'Active talent pool' },
    { label: 'Resumes Received', value: resumeCount, meta: 'All submissions' },
    { label: 'AI Parsed', value: parsedCount, meta: 'Ready for screening' },
    { label: 'Open Roles', value: 0, meta: 'Jobs module next' },
  ]

  return (
    <div className="space-y-8">
      <div className="border-b border-rule pb-7">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
          Recruitment Workspace
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,2.9rem)] leading-[1.05] text-ink">
          HR Overview
        </h1>
        <p className="mt-1.5 text-[14.5px] text-ink-muted">
          Welcome, <span className="font-medium text-ink">{user.name}</span>. Track
          candidate submissions and prepare structured job matching pipelines.
        </p>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-paper-elevated lg:grid-cols-4 lg:divide-y-0">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-[38px] leading-none text-ink">
              {stat.value}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted">{stat.meta}</p>
          </div>
        ))}
      </div>

      {/* Upcoming Modules */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Briefcase,
            title: 'Post Jobs',
            desc: 'Publish structured job descriptions with weighted skill criteria.',
          },
          {
            icon: Users,
            title: 'Review Candidates',
            desc: 'Screen parsed profiles ranked by AI fit score and skill overlap.',
          },
          {
            icon: CalendarClock,
            title: 'Interviews',
            desc: 'Coordinate shortlists and move applicants through hiring stages.',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              className="rounded-xl border border-dashed border-rule-strong bg-paper/70 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-paper-muted text-ink-muted">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-paper-muted px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
                  Planned
                </span>
              </div>
              <h2 className="mt-4 font-serif text-[22px] text-ink">
                {card.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                {card.desc}
              </p>
            </div>
          )
        })}
      </div>

      {/* Latest Candidate Resumes */}
      <section className="overflow-hidden rounded-xl border border-rule bg-paper-elevated">
        <div className="flex items-center gap-2 border-b border-rule px-6 py-4">
          <Sparkles className="h-4 w-4 text-accent" />
          <h2 className="text-[14px] font-semibold text-ink">
            Latest Candidate Resumes
          </h2>
        </div>

        {recentResumes.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13.5px] text-ink-muted">
            No candidate resumes have been uploaded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="border-b border-rule bg-paper/60 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                <tr>
                  <th className="px-6 py-3 font-medium">Candidate</th>
                  <th className="px-4 py-3 font-medium">Resume</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Skills</th>
                  <th className="px-6 py-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {recentResumes.map((r) => (
                  <tr key={r.id} className="hover:bg-paper/50">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-ink">
                        {r.user.name || 'Candidate'}
                      </p>
                      <p className="font-mono text-[11px] text-ink-faint">
                        {r.user.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-ink-muted">{r.fileName}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-ink-muted">
                      {r.skills.length > 0 ? r.skills.slice(0, 3).join(', ') : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-[12px] text-ink-faint">
                      {formatDate(r.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
