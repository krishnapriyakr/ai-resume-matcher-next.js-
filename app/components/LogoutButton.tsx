'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LogoutButton({
  className,
  variant = 'sidebar',
}: {
  className?: string
  variant?: 'sidebar' | 'inline'
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const handleLogout = async () => {
    setSigningOut(true)
    await signOut({ redirect: false })
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      disabled={signingOut}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-60',
        variant === 'sidebar'
          ? 'w-full px-3 py-2 text-paper/70 hover:text-paper hover:bg-paper/10'
          : 'px-3.5 py-2 border border-rule-strong bg-paper-elevated text-ink-muted hover:text-crimson-ink hover:border-crimson-ink/30',
        className
      )}
    >
      <LogOut className="h-4 w-4" />
      <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
    </button>
  )
}
