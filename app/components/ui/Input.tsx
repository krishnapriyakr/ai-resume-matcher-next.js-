import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
}

export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id || props.name

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12.5px] font-medium tracking-[0.01em] text-ink"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-faint bg-paper-elevated border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent',
          error
            ? 'border-crimson-ink focus:ring-crimson-ink/20 focus:border-crimson-ink'
            : 'border-rule-strong hover:border-ink/35',
          className
        )}
        suppressHydrationWarning
        {...props}
      />
      {error ? (
        <p className="text-[12px] text-crimson-ink">{error}</p>
      ) : hint ? (
        <p className="text-[12px] text-ink-faint">{hint}</p>
      ) : null}
    </div>
  )
}
