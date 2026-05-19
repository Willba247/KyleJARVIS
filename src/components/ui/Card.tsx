'use client'

import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
}

export function Card({ hover = true, className, children, ...props }: CardProps): JSX.Element {
  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-colors',
        'bg-surface border-border',
        hover && 'hover:border-border-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
