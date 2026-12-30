import { cn } from '@/lib/utils'

interface BrandMarkProps {
  inverted?: boolean
  compact?: boolean
  className?: string
}

export function BrandMark({
  inverted = false,
  compact = false,
  className,
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
          inverted
            ? 'border-paper/20 bg-paper/10 text-paper'
            : 'border-ink/15 bg-ink text-paper'
        )}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6.5h9.5M4 12h6.5M4 17.5h11.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="17.5"
            cy="9.5"
            r="3.25"
            stroke={inverted ? '#6fd1c1' : '#5eb8a9'}
            strokeWidth="2"
          />
          <path
            d="M19.8 11.8L22 14"
            stroke={inverted ? '#6fd1c1' : '#5eb8a9'}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[14px] font-semibold tracking-[-0.02em]',
              inverted ? 'text-paper' : 'text-ink'
            )}
          >
            AI Resume Matcher
          </span>
          <span
            className={cn(
              'mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em]',
              inverted ? 'text-paper/55' : 'text-ink-faint'
            )}
          >
            Talent Index
          </span>
        </span>
      )}
    </span>
  )
}
