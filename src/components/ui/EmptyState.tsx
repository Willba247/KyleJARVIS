import { type LucideIcon } from 'lucide-react'
import { Button } from './Button'

interface EmptyStateProps {
  icon: LucideIcon
  heading: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon: Icon, heading, description, action }: EmptyStateProps): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--color-surface-raised)' }}
      >
        <Icon size={22} style={{ color: 'var(--color-text-muted)' }} />
      </div>
      <h3 className="mb-1 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {heading}
      </h3>
      <p className="mb-4 max-w-xs text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        {description}
      </p>
      {action && (
        <Button variant="ghost" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
