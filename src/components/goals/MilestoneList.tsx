'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckSquare, Plus, Trash2 } from 'lucide-react'
import { fadeUp } from '@/lib/animation'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { useCreateMilestone, useToggleMilestone, useDeleteMilestone } from '@/hooks/useGoals'
import type { Milestone } from '@/types'

interface MilestoneListProps {
  goalId: string
  milestones: Milestone[]
}

export function MilestoneList({ goalId, milestones }: MilestoneListProps): JSX.Element {
  const [newTitle, setNewTitle] = useState('')
  const [adding, setAdding] = useState(false)

  const createMilestone = useCreateMilestone()
  const toggleMilestone = useToggleMilestone()
  const deleteMilestone = useDeleteMilestone()

  async function handleAdd(): Promise<void> {
    const title = newTitle.trim()
    if (!title) return
    await createMilestone.mutateAsync({ goalId, title })
    setNewTitle('')
    setAdding(false)
  }

  if (milestones.length === 0 && !adding) {
    return (
      <EmptyState
        icon={CheckSquare}
        heading="No milestones yet"
        description="Break this goal into smaller steps to track your progress."
        action={{ label: 'Add Milestone', onClick: () => setAdding(true) }}
      />
    )
  }

  return (
    <div className="space-y-2">
      <motion.ul layout className="space-y-1.5">
        <AnimatePresence initial={false}>
          {milestones.map((m) => (
            <motion.li
              key={m.id}
              layout
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="group flex items-center gap-3 rounded-lg border px-4 py-2.5 transition-colors bg-surface border-border hover:border-border-hover"
            >
              <button
                onClick={() => toggleMilestone.mutate({ id: m.id, completed: !m.completed, goalId })}
                className="flex-shrink-0 transition-colors"
                style={{ color: m.completed ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
                aria-label={m.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                <div
                  className="h-4 w-4 rounded border-2 flex items-center justify-center"
                  style={{
                    borderColor: m.completed ? 'var(--color-accent)' : 'var(--color-text-muted)',
                    backgroundColor: m.completed ? 'var(--color-accent)' : 'transparent',
                  }}
                >
                  {m.completed && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </button>

              <span
                className="flex-1 text-sm"
                style={{
                  color: m.completed ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
                  textDecoration: m.completed ? 'line-through' : 'none',
                }}
              >
                {m.title}
              </span>

              <button
                onClick={() => deleteMilestone.mutate({ id: m.id, goalId })}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--color-text-muted)' }}
                aria-label="Delete milestone"
              >
                <Trash2 size={14} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {adding ? (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex gap-2 pt-1"
          >
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleAdd()
                if (e.key === 'Escape') { setAdding(false); setNewTitle('') }
              }}
              placeholder="Milestone title…"
              className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors bg-surface border-border focus:border-border-focus focus:ring-1 focus:ring-border-focus text-text-primary placeholder:text-text-muted"
            />
            <Button size="sm" onClick={() => void handleAdd()} disabled={createMilestone.isPending}>
              Add
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setAdding(false); setNewTitle('') }}>
              Cancel
            </Button>
          </motion.div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setAdding(true)}
            className="mt-1"
          >
            <Plus size={14} />
            Add Milestone
          </Button>
        )}
      </AnimatePresence>
    </div>
  )
}
