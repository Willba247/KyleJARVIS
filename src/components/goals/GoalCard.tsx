'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { fadeUp } from '@/lib/animation'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Goal, Milestone } from '@/types'

interface GoalCardProps {
  goal: Goal
  milestones?: Milestone[]
}

const statusVariant: Record<Goal['status'], 'accent' | 'muted' | 'default'> = {
  active: 'accent',
  completed: 'muted',
  paused: 'default',
}

const statusLabel: Record<Goal['status'], string> = {
  active: 'Active',
  completed: 'Completed',
  paused: 'Paused',
}

export function GoalCard({ goal, milestones = [] }: GoalCardProps): JSX.Element {
  const router = useRouter()
  const isCompleted = goal.status === 'completed'
  const total = milestones.length
  const done = milestones.filter((m) => m.completed).length
  const progress = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <motion.div
      variants={fadeUp}
      layout
      whileHover={{ scale: 1.005 }}
      onClick={() => router.push(`/goals/${goal.id}`)}
      className={cn(
        'flex cursor-pointer items-center gap-4 rounded-xl border p-5 transition-colors',
        'bg-surface border-border hover:border-border-hover',
        isCompleted && 'opacity-40'
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-text-primary truncate">{goal.title}</span>
          <Badge variant={statusVariant[goal.status]}>{statusLabel[goal.status]}</Badge>
        </div>

        {total > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-surface-raised)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progress}%`, backgroundColor: 'var(--color-accent)' }}
              />
            </div>
            <span className="text-xs shrink-0" style={{ color: 'var(--color-text-muted)' }}>
              {done}/{total}
            </span>
          </div>
        )}

        {goal.target_date && (
          <p className="mt-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Due {formatDate(goal.target_date)}
          </p>
        )}
      </div>

      <ChevronRight size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
    </motion.div>
  )
}
