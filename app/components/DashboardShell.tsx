'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Briefcase,
  FileText,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UploadCloud,
  Users,
  X,
} from 'lucide-react'
import { BrandMark } from '@/app/components/ui/BrandMark'
import { LogoutButton } from '@/app/components/LogoutButton'
import { cn, getInitials } from '@/lib/utils'

interface DashboardShellProps {
  user: {
    name?: string | null
    email?: string | null
    role: string
  }
  children: React.ReactNode
}

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  exact?: boolean
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const candidateNav: NavItem[] = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Upload Resume', href: '/dashboard/upload-resume', icon: UploadCloud },
    { label: 'My Resumes', href: '/dashboard/resumes', icon: FileText },
  ]

  const hrNav: NavItem[] = [
    { label: 'HR Overview', href: '/dashboard/hr', icon: Briefcase, exact: true },
    { label: 'Upload Resume', href: '/dashboard/upload-resume', icon: UploadCloud },
    { label: 'My Resumes', href: '/dashboard/resumes', icon: FileText },
  ]

  const adminNav: NavItem[] = [
    { label: 'Admin Console', href: '/dashboard/admin', icon: ShieldCheck, exact: true },
    { label: 'HR Workspace', href: '/dashboard/hr', icon: Users, exact: true },
    { label: 'Upload Resume', href: '/dashboard/upload-resume', icon: UploadCloud },
    { label: 'My Resumes', href: '/dashboard/resumes', icon: FileText },
  ]

  const navItems =
    user.role === 'ADMIN' ? adminNav : user.role === 'HR' ? hrNav : candidateNav

  const roleLabel =
    user.role === 'ADMIN'
      ? 'Administrator'
      : user.role === 'HR'
      ? 'HR & Recruiting'
      : 'Candidate'

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-ink text-paper">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-paper/10 px-5">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            <BrandMark inverted />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-paper/60 hover:bg-paper/10 hover:text-paper lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pt-6">
          <p className="px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/40">
            Workspace · {roleLabel}
          </p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors',
                    active
                      ? 'bg-[#6fd1c1]/14 text-[#8be0d2] ring-1 ring-inset ring-[#6fd1c1]/25'
                      : 'text-paper/70 hover:bg-paper/[0.06] hover:text-paper'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-paper/45">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-paper/10 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-lg bg-paper/[0.05] px-3 py-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-paper">
            {getInitials(user.name || user.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-paper">
              {user.name || 'Account'}
            </p>
            <p className="truncate font-mono text-[10px] text-paper/50">
              {user.email}
            </p>
          </div>
        </div>
        <LogoutButton variant="sidebar" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-paper text-ink lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-rule bg-paper/90 px-5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-rule bg-paper-elevated p-2 text-ink-muted hover:text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                {roleLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/upload-resume"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-[12.5px] font-medium text-paper transition-colors hover:bg-accent-hover"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload resume</span>
              <span className="sm:hidden">Upload</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
