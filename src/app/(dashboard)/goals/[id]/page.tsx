'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Pencil, Trash2, Clock } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { PageTransition } from '@/components/layout/PageTransition'
import { MilestoneList } from '@/components/goals/MilestoneList'
import { ResourceList } from '@/components/goals/ResourceList'
import { GoalForm, type GoalFormValues } from '@/components/goals/GoalForm'
import { CountdownTimer } from '@/components/deadlines/CountdownTimer'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { fadeUp } from '@/lib/animation'
import { useGoal, useUpdateGoal, useDeleteGoal } from '@/hooks/useGoals'
import { useDeadlines } from '@/hooks/useDeadlines'
import { formatDate } from '@/lib/utils'
import type { Goal } from '@/types'

type Tab = 'milestones' | 'resources'

const statusVariant: Record<Goal['status'], 'accent' | 'muted' | 'default'> = {
  active: 'accent',
  completed: 'muted',
  paused: 'default',
}

function GoalDetailSkeleton(): JSX.Element {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <Skeleton className="h-24 w-full" />
    </div>
  )
}

export default function GoalDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('milestones')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const { data: goal, isLoading } = useGoal(id)
  const { data: deadlines } = useDeadlines()
  const updateGoal = useUpdateGoal()
  const deleteGoal = useDeleteGoal()

  const nextDeadline = (deadlines ?? [])
    .filter(
      (d) =>
        d.linked_goal_id === id &&
        d.status !== 'completed' &&
        d.status !== 'missed'
    )
    .sort((a, b) => a.date.localeCompare(b.date))[0]

  async function handleUpdate(values: GoalFormValues): Promise<void> {
    await updateGoal.mutateAsync({
      id,
      title: values.title,
      description: values.description ?? null,
      timeframe: values.timeframe,
      status: values.status,
      target_date: values.target_date ?? null,
    })
    setEditOpen(false)
  }

  async function handleDelete(): Promise<void> {
    await deleteGoal.mutateAsync(id)
    router.push('/goals')
  }

  if (isLoading) {
    return (
      <PageTransition>
        <GoalDetailSkeleton />
      </PageTransition>
    )
  }

  if (!goal) {
    return (
      <PageTransition>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Goal not found.</p>
      </PageTransition>
    )
  }

  const tabClass = (tab: Tab): string =>
    `px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
      activeTab === tab
        ? 'border-accent text-accent'
        : 'border-transparent text-text-secondary hover:text-text-primary'
    }`

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Back + actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/goals')}
            className="flex items-center gap-1.5 text-sm transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <ArrowLeft size={14} />
            Goals
          </button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil size={14} />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(true)}>
              <Trash2 size={14} />
              Delete
            </Button>
          </div>
        </div>

        {/* Title + badge */}
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {goal.title}
            </h1>
            <Badge variant={statusVariant[goal.status]}>
              {goal.status.charAt(0).toUpperCase() + goal.status.slice(1)}
            </Badge>
            {goal.target_date && (
              <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                Due {formatDate(goal.target_date)}
              </span>
            )}
          </div>

          {goal.description && (
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="mt-3 text-sm leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {goal.description}
            </motion.p>
          )}
        </div>

        {/* Upcoming deadline callout */}
        {nextDeadline && (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-3 rounded-lg border px-4 py-3"
            style={{
              backgroundColor: 'var(--color-accent-subtle)',
              borderColor: 'var(--color-border)',
            }}
          >
            <Clock size={14} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              {nextDeadline.title}
            </span>
            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {format(parseISO(nextDeadline.date), 'd MMM yyyy')}
            </span>
            <CountdownTimer date={nextDeadline.date} />
          </motion.div>
        )}

        {/* Tabs */}
        <div>
          <div className="flex border-b" style={{ borderColor: 'var(--color-border)' }}>
            <button className={tabClass('milestones')} onClick={() => setActiveTab('milestones')}>
              Milestones
            </button>
            <button className={tabClass('resources')} onClick={() => setActiveTab('resources')}>
              Resources
            </button>
          </div>

          <div className="mt-6">
            <AnimatePresence mode="wait">
              {activeTab === 'milestones' ? (
                <motion.div key="milestones" variants={fadeUp} initial="hidden" animate="visible" exit="exit">
                  <MilestoneList goalId={id} milestones={goal.milestones} />
                </motion.div>
              ) : (
                <motion.div key="resources" variants={fadeUp} initial="hidden" animate="visible" exit="exit">
                  <ResourceList goalId={id} resources={goal.goal_resources} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Goal">
        <GoalForm
          defaultValues={{
            title: goal.title,
            description: goal.description ?? undefined,
            timeframe: goal.timeframe,
            status: goal.status,
            target_date: goal.target_date ?? undefined,
          }}
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
          loading={updateGoal.isPending}
          submitLabel="Save Changes"
        />
      </Modal>

      {/* Delete confirm modal */}
      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Goal">
        <p className="mb-5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          This will permanently delete <strong style={{ color: 'var(--color-text-primary)' }}>{goal.title}</strong> and all its milestones and resources.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={() => void handleDelete()} disabled={deleteGoal.isPending}>
            {deleteGoal.isPending ? 'Deleting…' : 'Delete Goal'}
          </Button>
        </div>
      </Modal>
    </PageTransition>
  )
}
