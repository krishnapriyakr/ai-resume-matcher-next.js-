import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import {
  ArrowRight,
  Briefcase,
  ClipboardList,
  FileText,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatDate, formatFileSize } from '@/lib/utils'
import { StatusBadge } from '@/app/components/ui/StatusBadge'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, role: true },
  })

  if (!user) {
    redirect('/login')
  }

  if (user.role === 'ADMIN') {
    redirect('/dashboard/admin')
  }

  if (user.role === 'HR') {
    redirect('/dashboard/hr')
  }

  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  })

  const parsedCount = resumes.filter((r) => r.status === 'COMPLETED').length
  const pendingCount = resumes.filter(
    (r) => r.status === 'PENDING' || r.status === 'PROCESSING'
  ).length
  const totalSkills = new Set(resumes.flatMap((r) => r.skills)).size

  const stats = [
    { label: 'Total Resumes', value: resumes.length, meta: 'In private vault' },
    { label: 'AI Parsed', value: parsedCount, meta: 'Ready to match' },
    { label: 'Awaiting Parse', value: pendingCount, meta: 'Queued documents' },
    { label: 'Unique Skills', value: totalSkills, meta: 'Extracted signals' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-rule pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
            Candidate Dashboard
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,2.9rem)] leading-[1.05] text-ink">
            Welcome back, {user.name?.split(' ')[0] || 'Candidate'}.
          </h1>
          <p className="mt-1.5 text-[14.5px] text-ink-muted">
            Manage your resume vault, run AI skill extraction, and track readiness.
          </p>
        </div>

        <Link
          href="/dashboard/upload-resume"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper transition-colors hover:bg-accent"
        >
          <UploadCloud className="h-4 w-4" />
          Upload new resume
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 divide-x divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-paper-elevated lg:grid-cols-4 lg:divide-y-0">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-[40px] leading-none text-ink">
              {stat.value}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted">{stat.meta}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/upload-resume"
          className="group flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-5 transition-all hover:border-accent hover:shadow-sm"
        >
          <div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <UploadCloud className="h-4 w-4" />
            </span>
            <h2 className="mt-4 font-serif text-[21px] text-ink">Upload Resume</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
              Add a PDF or DOCX to your private candidate archive.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent">
            Upload now
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          href="/dashboard/resumes"
          className="group flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-5 transition-all hover:border-accent hover:shadow-sm"
        >
          <div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-paper-muted text-ink">
              <FileText className="h-4 w-4" />
            </span>
            <h2 className="mt-4 font-serif text-[21px] text-ink">My Resumes</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
              Inspect parsed skills, retry extraction, or remove files.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink group-hover:text-accent">
            Open vault
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <div className="flex flex-col justify-between rounded-xl border border-dashed border-rule-strong bg-paper/70 p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-paper-muted text-ink-faint">
                <Briefcase className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-paper-muted px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
                Soon
              </span>
            </div>
            <h2 className="mt-4 font-serif text-[21px] text-ink-muted">Browse Jobs</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-faint">
              AI-ranked job matches based on your parsed skill profile.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] text-ink-faint">
            Next milestone
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-dashed border-rule-strong bg-paper/70 p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-paper-muted text-ink-faint">
                <ClipboardList className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-paper-muted px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
                Soon
              </span>
            </div>
            <h2 className="mt-4 font-serif text-[21px] text-ink-muted">Applications</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-faint">
              Track review stages from submission through final offer.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] text-ink-faint">
            Next milestone
          </span>
        </div>
      </div>

      {/* Recent Resumes Ledger */}
      <section className="overflow-hidden rounded-xl border border-rule bg-paper-elevated">
        <div className="flex items-center justify-between border-b border-rule px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <h2 className="text-[14px] font-semibold text-ink">Recent Resumes</h2>
          </div>
          {resumes.length > 0 && (
            <Link
              href="/dashboard/resumes"
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-accent hover:underline"
            >
              View all ({resumes.length})
            </Link>
          )}
        </div>

        {resumes.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-serif text-[24px] text-ink">
              Your vault is currently empty
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-muted">
              Upload your first PDF resume to extract skills, experience, and an
              AI-ready structured summary.
            </p>
            <Link
              href="/dashboard/upload-resume"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-paper hover:bg-accent-hover"
            >
              <UploadCloud className="h-4 w-4" />
              Upload first resume
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="border-b border-rule bg-paper/70 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                <tr>
                  <th className="px-6 py-3 font-medium">Document</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Skills</th>
                  <th className="px-6 py-3 text-right font-medium">Uploaded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {resumes.slice(0, 5).map((resume) => (
                  <tr
                    key={resume.id}
                    className="transition-colors hover:bg-paper/60"
                  >
                    <td className="px-6 py-3.5 font-medium text-ink">
                      <Link
                        href="/dashboard/resumes"
                        className="hover:text-accent hover:underline"
                      >
                        {resume.fileName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-ink-muted">
                      {formatFileSize(resume.fileSize)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={resume.status} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-ink-muted">
                      {resume.skills.length > 0
                        ? `${resume.skills.length} found`
                        : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-[12px] text-ink-faint">
                      {formatDate(resume.createdAt)}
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
