import { cn } from '@/lib/utils'

type StatusVariant = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

const STATUS_STYLES: Record<
  StatusVariant,
  { wrapper: string; dot: string; label: string }
> = {
  PENDING: {
    wrapper: 'bg-amber-soft text-amber-ink border-amber-ink/15',
    dot: 'bg-amber-ink',
    label: 'Pending',
  },
  PROCESSING: {
    wrapper: 'bg-slate-soft text-slate-ink border-slate-ink/15',
    dot: 'bg-slate-ink animate-pulse',
    label: 'Processing',
  },
  COMPLETED: {
    wrapper: 'bg-accent-soft text-accent border-accent/20',
    dot: 'bg-accent',
    label: 'Parsed',
  },
  FAILED: {
    wrapper: 'bg-crimson-soft text-crimson-ink border-crimson-ink/20',
    dot: 'bg-crimson-ink',
    label: 'Failed',
  },
}

export function StatusBadge({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const config =
    STATUS_STYLES[status as StatusVariant] ?? STATUS_STYLES.PENDING

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em]',
        config.wrapper,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  )
}
