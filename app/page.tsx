import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileSearch,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { BrandMark } from '@/app/components/ui/BrandMark'

const MOCK_SKILLS = [
  { name: 'TypeScript', score: 96, matched: true },
  { name: 'Next.js & React', score: 94, matched: true },
  { name: 'PostgreSQL / Prisma', score: 89, matched: true },
  { name: 'System Design', score: 82, matched: true },
  { name: 'Kubernetes', score: 38, matched: false },
]

const STAGES = [
  {
    index: '01',
    icon: FileSearch,
    title: 'Ingest & Extract',
    description:
      'Upload PDF or DOCX resumes into encrypted private storage. Structured text extraction strips layout noise while preserving career chronology.',
    detail: 'PDF · DOC · DOCX · MAX 10MB',
  },
  {
    index: '02',
    icon: Sparkles,
    title: 'AI Semantic Parsing',
    description:
      'Language models normalize raw prose into typed profiles — hard skills, domain tools, years of experience, education, and executive summaries.',
    detail: 'JSON SCHEMA · ZERO HALLUCINATION',
  },
  {
    index: '03',
    icon: Target,
    title: 'Role Alignment & Gaps',
    description:
      'Compare every candidate directly against role specifications to surface overall fit, weighted skill scores, key strengths, and missing requirements.',
    detail: 'SCORE MATRIX · GAP DIAGNOSTICS',
  },
]

const PORTALS = [
  {
    label: 'Candidates',
    icon: Layers,
    heading: 'Know how your resume reads before recruiters do.',
    points: [
      'Private, authenticated resume vault',
      'Instant skill and seniority extraction',
      'Clear status tracking from upload to match',
    ],
    cta: 'Create candidate account',
    href: '/register',
  },
  {
    label: 'HR & Recruiters',
    icon: Users,
    heading: 'Screen faster with evidence, not keyword guesswork.',
    points: [
      'Structured candidate summaries side-by-side',
      'Weighted skill and experience breakdowns',
      'Role-scoped workspace provisioned by admins',
    ],
    cta: 'Sign in as HR',
    href: '/login',
  },
  {
    label: 'Administrators',
    icon: ShieldCheck,
    heading: 'Full governance over access, teams, and pipelines.',
    points: [
      'Role-based access control across every route',
      'Provision and audit HR team accounts',
      'Monitor platform resume parsing volume',
    ],
    cta: 'Open admin portal',
    href: '/login',
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="focus:outline-none">
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-ink-muted md:flex">
            <a href="#workflow" className="transition-colors hover:text-ink">
              Workflow
            </a>
            <a href="#preview" className="transition-colors hover:text-ink">
              Evaluation Sheet
            </a>
            <a href="#portals" className="transition-colors hover:text-ink">
              Workspaces
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-[13.5px] font-medium text-ink-muted transition-colors hover:bg-paper-muted hover:text-ink"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-[13.5px] font-medium text-paper transition-colors hover:bg-accent"
            >
              Get started
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-rule bg-paper-grid">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-paper via-paper/70 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-12 lg:items-center lg:pb-28 lg:pt-24">
          <div className="lg:col-span-7">
            <div className="animate-rise mb-6 inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-accent">
                Structured Talent Intelligence
              </span>
            </div>

            <h1 className="animate-rise-delay-1 font-serif text-[clamp(2.6rem,5.4vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-ink">
              Read every resume with{' '}
              <span className="text-accent">structured</span> precision.
            </h1>

            <p className="animate-rise-delay-2 mt-6 max-w-xl text-[16px] leading-[1.65] text-ink-muted sm:text-[17px]">
              Upload candidate documents, extract clean structured profiles with
              AI, and surface transparent skill-gap evaluations — built on a
              role-governed workspace for candidates, HR teams, and admins.
            </p>

            <div className="animate-rise-delay-3 mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-[14.5px] font-medium text-paper shadow-xs transition-all hover:bg-accent-hover"
              >
                Start uploading resumes
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-rule-strong bg-paper-elevated px-6 py-3 text-[14.5px] font-medium text-ink transition-colors hover:border-ink/40 hover:bg-paper-muted"
              >
                Open workspace
              </Link>
            </div>

            <dl className="animate-rise-delay-3 mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-rule pt-6">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                  Input Formats
                </dt>
                <dd className="mt-1 font-serif text-[26px] leading-none text-ink">
                  PDF &amp; DOCX
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                  Access Model
                </dt>
                <dd className="mt-1 font-serif text-[26px] leading-none text-ink">
                  3-Role RBAC
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                  Output Format
                </dt>
                <dd className="mt-1 font-serif text-[26px] leading-none text-ink">
                  Typed JSON
                </dd>
              </div>
            </dl>
          </div>

          {/* Right side: Sample Evaluation Sheet */}
          <div id="preview" className="animate-rise-delay-2 lg:col-span-5">
            <div className="relative">
              <div
                className="absolute -inset-3 -rotate-1 rounded-2xl border border-rule bg-paper-muted/70"
                aria-hidden="true"
              />
              <div className="relative rounded-2xl border border-ink/12 bg-paper-elevated shadow-[0_24px_60px_-24px_rgba(20,20,19,0.22)]">
                {/* Sheet header */}
                <div className="flex items-center justify-between border-b border-rule px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                      Sample Parse Dossier
                    </span>
                  </div>
                  <span className="font-mono text-[10.5px] text-ink-faint">
                    ID · #R-0418
                  </span>
                </div>

                {/* Candidate row */}
                <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                      Senior Full-Stack Engineer
                    </p>
                    <h2 className="mt-1 font-serif text-[28px] leading-tight text-ink">
                      Aanya Nair
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted">
                      5.5 years exp · B.Tech Computer Science
                    </p>
                  </div>

                  <div className="flex flex-col items-end rounded-xl border border-accent-line bg-accent-soft px-3.5 py-2.5">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-accent">
                      Fit Index
                    </span>
                    <span className="font-mono text-[28px] font-semibold leading-none tracking-[-0.03em] text-accent mt-1">
                      91<span className="text-[14px] font-normal">%</span>
                    </span>
                  </div>
                </div>

                {/* Skill alignment bars */}
                <div className="space-y-3 px-5 py-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                      Extracted Skill Alignment
                    </span>
                    <span className="font-mono text-[10px] text-ink-faint">
                      4 / 5 Matched
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {MOCK_SKILLS.map((skill) => (
                      <div key={skill.name} className="space-y-1">
                        <div className="flex items-center justify-between text-[12.5px]">
                          <span className="font-medium text-ink">{skill.name}</span>
                          <span
                            className={`font-mono text-[11px] ${
                              skill.matched ? 'text-accent' : 'text-amber-ink'
                            }`}
                          >
                            {skill.matched ? `${skill.score}%` : 'Gap'}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-muted">
                          <div
                            className={`h-full rounded-full ${
                              skill.matched ? 'bg-accent' : 'bg-amber-ink/60'
                            }`}
                            style={{ width: `${skill.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer meta */}
                <div className="flex items-center justify-between rounded-b-2xl border-t border-rule bg-paper/70 px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-accent">
                    <Check className="h-3.5 w-3.5" />
                    Structured profile verified
                  </span>
                  <span className="font-mono text-[10px] text-ink-faint">
                    PREVIEW DATA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Band */}
      <section id="workflow" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
              The Pipeline
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,4vw,3.1rem)] leading-[1.05] text-ink">
              From raw document to structured signal.
            </h2>
          </div>
          <p className="max-w-sm text-[14px] leading-relaxed text-ink-muted">
            Every uploaded file moves through a traceable, auditable three-step
            parsing flow with real-time status tracking.
          </p>
        </div>

        <div className="mt-0 grid divide-y divide-rule border-b border-rule md:grid-cols-3 md:divide-x md:divide-y-0">
          {STAGES.map((stage) => {
            const Icon = stage.icon
            return (
              <div
                key={stage.index}
                className="flex flex-col justify-between py-8 md:px-7 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-ink-faint">
                      STEP {stage.index}
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-paper-elevated text-accent">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-6 font-serif text-[26px] leading-tight text-ink">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.65] text-ink-muted">
                    {stage.description}
                  </p>
                </div>
                <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                  {stage.detail}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Dark Contrast Feature Band */}
      <section className="border-y border-ink/10 bg-ink bg-ink-grid text-paper">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#6fd1c1]">
                Security &amp; Architecture
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.2rem)] leading-[1.04]">
                Built like a private archive, not a public bucket.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-[1.65] text-paper/70">
                Candidate resumes are stored outside the public web root,
                sanitized with UUID identifiers, and served exclusively through
                authenticated, role-checked API routes backed by NextAuth and
                PostgreSQL.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  k: 'Private Vault',
                  v: 'Files served via /api/resumes/[id]/file with strict ownership checks.',
                },
                {
                  k: 'Role Isolation',
                  v: 'Dedicated dashboards for Candidates, HR reviewers, and Admins.',
                },
                {
                  k: 'Typed Persistence',
                  v: 'Normalized Prisma schema on Neon Postgres ready for matching.',
                },
                {
                  k: 'Retry-Safe Parsing',
                  v: 'Clean state transitions across Pending, Processing, Parsed, and Failed.',
                },
              ].map((item) => (
                <div
                  key={item.k}
                  className="rounded-xl border border-paper/12 bg-paper/[0.04] p-5"
                >
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6fd1c1]">
                    {item.k}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-paper/75">
                    {item.v}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section id="portals" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="mb-12 max-w-xl">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
            Workspaces
          </p>
          <h2 className="mt-2 font-serif text-[clamp(2rem,4vw,3.1rem)] leading-[1.05] text-ink">
            One platform, three focused roles.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {PORTALS.map((portal) => {
            const Icon = portal.icon
            return (
              <div
                key={portal.label}
                className="flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-6 transition-all hover:border-ink/30 hover:shadow-[0_14px_34px_-20px_rgba(20,20,19,0.22)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent">
                      {portal.label}
                    </span>
                    <Icon className="h-4 w-4 text-ink-faint" />
                  </div>
                  <h3 className="mt-4 font-serif text-[23px] leading-snug text-ink">
                    {portal.heading}
                  </h3>
                  <ul className="mt-5 space-y-2.5 text-[13.5px] text-ink-muted">
                    {portal.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={portal.href}
                  className="mt-7 inline-flex items-center gap-1.5 border-t border-rule pt-4 text-[13.5px] font-medium text-ink transition-colors hover:text-accent"
                >
                  {portal.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-rule bg-paper-muted/50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <BrandMark />
          <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
            <Link href="/login" className="hover:text-ink">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-ink">
              Register
            </Link>
            <span>Next.js 16 · Prisma · OpenAI</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
