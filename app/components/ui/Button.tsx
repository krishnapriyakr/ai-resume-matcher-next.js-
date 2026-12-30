import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ink' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] rounded-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'

  const variants = {
    primary: 'bg-accent text-paper hover:bg-accent-hover shadow-xs',
    ink: 'bg-ink text-paper hover:bg-ink-soft shadow-xs',
    secondary:
      'bg-paper-muted text-ink border border-rule hover:border-rule-strong hover:bg-paper',
    outline:
      'border border-rule-strong bg-transparent text-ink hover:bg-paper-muted',
    ghost: 'bg-transparent text-ink-muted hover:text-ink hover:bg-paper-muted',
    danger:
      'bg-crimson-soft text-crimson-ink border border-crimson-ink/20 hover:bg-crimson-ink hover:text-paper',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-[13px]',
    md: 'px-4 py-2.5 text-[13.5px]',
    lg: 'px-6 py-3 text-[14.5px]',
  }

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
