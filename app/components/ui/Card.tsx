import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={cn(
        'bg-paper-elevated rounded-xl border border-rule transition-colors',
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }: CardProps) {
  return (
    <div className={cn('px-6 py-5 border-b border-rule', className)}>
      {children}
    </div>
  )
}

export function CardBody({ children, className = '' }: CardProps) {
  return <div className={cn('px-6 py-5', className)}>{children}</div>
}

export function CardFooter({ children, className = '' }: CardProps) {
  return (
    <div
      className={cn(
        'px-6 py-4 border-t border-rule bg-paper/60 rounded-b-xl',
        className
      )}
    >
      {children}
    </div>
  )
}
