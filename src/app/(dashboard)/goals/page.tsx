'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Plus } from 'lucide-react'
import { PageTransition } from '@/components/layout/PageTransition'
import { PageHeader } from '@/components/layout/PageHeader'
import { GoalCard } from '@/components/goals/GoalCard'
import { GoalForm, type GoalFormValues } from '@/components/goals/GoalForm'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { staggerContainer, fadeUp } from '@/lib/animation'
import { useGoals, useCreateGoal } from '@/hooks/useGoals'
import { pluralise } from '@/lib/utils'
import type { Goal, GoalTimeframe } from '@/types'

const timeframeOrder: GoalTimeframe[] = ['short', 'medium', 'long']
const timeframeLabel: Record<GoalTimeframe, string> = {
  short: 'Short-term',
  medium: 'Medium-term',
  long: 'Long-term',
}

function GoalsPageSkeleton(): JSX.Element {
  return (
    <div className="space-y-8">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ))}
    </div>
  )
}

export default function GoalsPage(): JSX.Element {
  const [modalOpen, setModalOpen] = useState(false)
  const { data: goals, isLoading, error } = useGoals()
  const createGoal = useCreateGoal()

  async function handleCreate(values: GoalFormValues): Promise<void> {
    await createGoal.mutateAsync({
      title: values.title,
      description: values.description ?? null,
      timeframe: values.timeframe,
      status: values.status,
      target_date: values.target_date ?? null,
    })
    setModalOpen(false)
  }

  const grouped = timeframeOrder.reduce<Record<GoalTimeframe, { active: Goal[]; completed: Goal[] }>>(
    (acc, tf) => {
      const inGroup = (goals ?? []).filter((g) => g.timeframe === tf)
      acc[tf] = {
        active: inGroup.filter((g) => g.status !== 'completed'),
        completed: inGroup.filter((g) => g.status === 'completed'),
      }
      return acc
    },
    { short: { active: [], completed: [] }, medium: { active: [], completed: [] }, long: { active: [], completed: [] } }
  )

  const hasAnyGoals = (goals ?? []).length > 0

  return (
    <PageTransition>
      <div className="space-y-8">
        <PageHeader
          title="Goals"
          description="Track your anaesthetics career goals."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              New Goal
            </Button>
          }
        />

        {error && (
          <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
            {error instanceof Error ? error.message : 'Failed to load goals.'}
          </p>
        )}
        {createGoal.isError && (
          <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
            {createGoal.error instanceof Error ? createGoal.error.message : 'Failed to create goal.'}
          </p>
        )}

        {isLoading ? (
          <GoalsPageSkeleton />
        ) : !hasAnyGoals ? (
          <EmptyState
            icon={Target}
            heading="No goals yet"
            description="Start by adding your first goal to track your anaesthetics career progress."
            action={{ label: 'New Goal', onClick: () => setModalOpen(true) }}
          />
        ) : (
          <div className="space-y-10">
            {timeframeOrder.map((tf) => {
              const { active, completed } = grouped[tf]
              const allInGroup = [...active, ...completed]
              if (allInGroup.length === 0) return null

              return (
                <section key={tf}>
                  <h2 className="mb-4 text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                    {timeframeLabel[tf]}{' '}
                    <span style={{ color: 'var(--color-text-muted)' }}>
                      ({active.length} {pluralise(active.length, 'goal')})
                    </span>
                  </h2>

                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    layout
                    className="space-y-2"
                  >
                    <AnimatePresence mode="popLayout">
                      {active.map((goal) => (
                        <GoalCard key={goal.id} goal={goal} />
                      ))}
                      {completed.map((goal) => (
                        <GoalCard key={goal.id} goal={goal} />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </section>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Goal">
        <GoalForm
          onSubmit={handleCreate}
          onCancel={() => setModalOpen(false)}
          loading={createGoal.isPending}
          submitLabel="Create Goal"
        />
      </Modal>
    </PageTransition>
  )
}
