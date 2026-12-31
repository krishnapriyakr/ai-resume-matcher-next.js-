import Link from 'next/link'
import { Check } from 'lucide-react'
import { BrandMark } from '@/app/components/ui/BrandMark'

interface AuthShellProps {
  children: React.ReactNode
  eyebrow: string
  heading: string
  subheading: string
}

export function AuthShell({
  children,
  eyebrow,
  heading,
  subheading,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-12">
      {/* Editorial Dark Left Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink bg-ink-grid p-12 text-paper lg:col-span-5 lg:flex">
        <div>
          <Link href="/" className="inline-block">
            <BrandMark inverted />
          </Link>

          <div className="mt-20">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#6fd1c1]">
              {eyebrow}
            </p>
            <h1 className="mt-4 font-serif text-[40px] font-semibold leading-[1.06] tracking-[-0.03em]">
              {heading}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-[1.65] text-paper/70">
              {subheading}
            </p>
          </div>
        </div>

        {/* Mini dossier visual */}
        <div className="space-y-6">
          <div className="rounded-xl border border-paper/12 bg-paper/[0.04] p-5">
            <div className="flex items-center justify-between border-b border-paper/10 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/55">
                Extraction Snapshot
              </span>
              <span className="font-mono text-[10px] text-[#6fd1c1]">
                STATUS: PARSED
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 text-[13px] text-paper/80">
              {[
                'Structured skills, education & seniority',
                'Private authenticated resume downloads',
                'Role-separated Candidate, HR & Admin portals',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#6fd1c1]/15 text-[#6fd1c1]">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/40">
            AI Resume Matcher · Precision Talent Index
          </p>
        </div>
      </aside>

      {/* Form Panel */}
      <main className="flex flex-col justify-between px-5 py-8 sm:px-10 lg:col-span-7 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="lg:hidden">
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-ink"
          >
            ← Back to home
          </Link>
        </div>

        <div className="mx-auto my-12 w-full max-w-[420px]">{children}</div>

        <div className="text-center font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-faint lg:text-left">
          Protected by encrypted JWT sessions
        </div>
      </main>
    </div>
  )
}
