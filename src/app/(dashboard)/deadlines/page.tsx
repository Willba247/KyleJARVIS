'use client'

import { useState, useRef, useEffect } from 'react'
import {
  GraduationCap,
  Building2,
  FlaskConical,
  BookOpen,
  Calendar,
  MoreHorizontal,
  ChevronUp,
  ChevronDown,
  Pencil,
  Trash2,
} from 'lucide-react'
import { format, parseISO, isPast, isToday } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition } from '@/components/layout/PageTransition'
import { PageHeader } from '@/components/layout/PageHeader'
import { CountdownTimer } from '@/components/deadlines/CountdownTimer'
import { DeadlineForm } from '@/components/deadlines/DeadlineForm'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useDeadlines, useUpdateDeadline, useDeleteDeadline } from '@/hooks/useDeadlines'
import { useGoals } from '@/hooks/useGoals'
import { fadeUp } from '@/lib/animation'
import type { Deadline, DeadlineCategory } from '@/types'

type SortKey = 'title' | 'date' | 'category' | 'days_remaining' | 'status' | 'linked_goal'
type SortDir = 'asc' | 'desc'
type FilterCategory = DeadlineCategory | 'all'

const CATEGORY_LABELS: Record<DeadlineCategory, string> = {
  exam: 'Exam',
  hospital_application: 'Hospital Application',
  research: 'Research',
  course: 'Course',
  other: 'Other',
}

const CATEGORY_ICONS: Record<DeadlineCategory, React.ReactNode> = {
  exam: <GraduationCap size={14} />,
  hospital_application: <Building2 size={14} />,
  research: <FlaskConical size={14} />,
  course: <BookOpen size={14} />,
  other: <Calendar size={14} />,
}

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'exam', label: 'Exam' },
  { value: 'hospital_application', label: 'Hospital Application' },
  { value: 'research', label: 'Research' },
  { value: 'course', label: 'Course' },
  { value: 'other', label: 'Other' },
]

function statusBadge(deadline: Deadline): JSX.Element {
  const { status, date } = deadline
  if (status === 'upcoming') {
    const overdue = !isToday(parseISO(date)) && isPast(parseISO(date))
    return overdue ? (
      <Badge variant="danger">Overdue</Badge>
    ) : (
      <Badge variant="success">Upcoming</Badge>
    )
  }
  if (status === 'submitted') return <Badge variant="warning">Submitted</Badge>
  if (status === 'completed') return <Badge variant="muted">Completed</Badge>
  return <Badge variant="danger">Missed</Badge>
}

const STATUS_CYCLE: Record<'upcoming' | 'submitted', 'submitted' | 'completed'> = {
  upcoming: 'submitted',
  submitted: 'completed',
}

interface OverflowMenuProps {
  onMarkMissed: () => void
  onEdit: () => void
  onDelete: () => void
}

function OverflowMenu({ onMarkMissed, onEdit, onDelete }: OverflowMenuProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent): void {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="rounded-md p-1.5 text-text-muted transition-colors hover:text-text-primary hover:bg-surface-raised"
        aria-label="More actions"
      >
        <MoreHorizontal size={14} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="absolute right-0 top-full z-20 mt-1 min-w-[160px] rounded-lg border border-border bg-surface shadow-lg"
          >
            <button
              onClick={() => { onMarkMissed(); setOpen(false) }}
              className="w-full px-3.5 py-2 text-left text-sm text-danger transition-colors hover:bg-surface-raised"
            >
              Mark as missed
            </button>
            <button
              onClick={() => { onEdit(); setOpen(false) }}
              className="w-full px-3.5 py-2 text-left text-sm text-text-primary transition-colors hover:bg-surface-raised"
            >
              Edit
            </button>
            <button
              onClick={() => { onDelete(); setOpen(false) }}
              className="w-full px-3.5 py-2 text-left text-sm text-danger transition-colors hover:bg-surface-raised"
            >
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SortIcon({ column, sortKey, sortDir }: { column: SortKey; sortKey: SortKey; sortDir: SortDir }): JSX.Element {
  if (column !== sortKey) return <ChevronDown size={12} className="opacity-30" />
  return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
}

function TableSkeleton(): JSX.Element {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

export default function DeadlinesPage(): JSX.Element {
  const { data: deadlines, isLoading, error: deadlinesError } = useDeadlines()
  const { data: goals } = useGoals()
  const updateDeadline = useUpdateDeadline()
  const deleteDeadline = useDeleteDeadline()

  const [filter, setFilter] = useState<FilterCategory>('all')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [createOpen, setCreateOpen] = useState(false)
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null)
  const [deletingDeadline, setDeletingDeadline] = useState<Deadline | null>(null)

  function handleSort(key: SortKey): void {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function handleStatusClick(deadline: Deadline): void {
    if (deadline.status === 'upcoming' || deadline.status === 'submitted') {
      const next = STATUS_CYCLE[deadline.status]
      void updateDeadline.mutateAsync({ id: deadline.id, status: next })
    }
  }

  function handleMarkMissed(deadline: Deadline): void {
    void updateDeadline.mutateAsync({ id: deadline.id, status: 'missed' })
  }

  async function handleDelete(): Promise<void> {
    if (!deletingDeadline) return
    await deleteDeadline.mutateAsync(deletingDeadline.id)
    setDeletingDeadline(null)
  }

  const filtered = (deadlines ?? []).filter(
    (d) => filter === 'all' || d.category === filter
  )

  const goalsMap = Object.fromEntries((goals ?? []).map((g) => [g.id, g.title]))

  const STATUS_SORT_ORDER: Record<string, number> = {
    upcoming: 0,
    submitted: 1,
    completed: 2,
    missed: 3,
  }

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0
    if (sortKey === 'date' || sortKey === 'days_remaining') {
      cmp = a.date.localeCompare(b.date)
    } else if (sortKey === 'title') {
      cmp = a.title.localeCompare(b.title)
    } else if (sortKey === 'category') {
      cmp = a.category.localeCompare(b.category)
    } else if (sortKey === 'status') {
      cmp = (STATUS_SORT_ORDER[a.status] ?? 0) - (STATUS_SORT_ORDER[b.status] ?? 0)
    } else if (sortKey === 'linked_goal') {
      const aTitle = (a.linked_goal_id && goalsMap[a.linked_goal_id]) ? goalsMap[a.linked_goal_id] ?? '' : ''
      const bTitle = (b.linked_goal_id && goalsMap[b.linked_goal_id]) ? goalsMap[b.linked_goal_id] ?? '' : ''
      cmp = aTitle.localeCompare(bTitle)
    }
    return sortDir === 'asc' ? cmp : -cmp
  })

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Deadlines"
          description="Track upcoming applications and exams."
          action={
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
              Add Deadline
            </Button>
          }
        />

        {/* Filter bar */}
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === value
                  ? 'text-black'
                  : 'border border-border text-text-secondary hover:border-border-hover hover:text-text-primary'
              }`}
              style={filter === value ? { backgroundColor: 'var(--color-accent)' } : {}}
            >
              {label}
            </button>
          ))}
        </div>

        {deadlinesError && (
          <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
            {deadlinesError instanceof Error ? deadlinesError.message : 'Failed to load deadlines.'}
          </p>
        )}

        {isLoading ? (
          <TableSkeleton />
        ) : sorted.length === 0 ? (
          filter !== 'all' ? (
            <EmptyState
              icon={Calendar}
              heading="No matching deadlines"
              description={`No deadlines in the "${CATEGORY_LABELS[filter as DeadlineCategory]}" category.`}
            />
          ) : (
            <EmptyState
              icon={Calendar}
              heading="No deadlines yet"
              description="Add your first deadline to track what's coming up."
              action={{ label: 'Add Deadline', onClick: () => setCreateOpen(true) }}
            />
          )
        ) : (
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                  {(
                    [
                      { key: 'title', label: 'Title' },
                      { key: 'category', label: 'Category' },
                      { key: 'date', label: 'Date' },
                      { key: 'days_remaining', label: 'Days Remaining' },
                      { key: 'status', label: 'Status' },
                      { key: 'linked_goal', label: 'Linked Goal' },
                    ] as { key: SortKey; label: string }[]
                  ).map(({ key, label }) => (
                    <th
                      key={key}
                      className="cursor-pointer py-3 pr-4 text-left font-medium"
                      style={{ color: 'var(--color-text-muted)' }}
                      onClick={() => handleSort(key)}
                    >
                      <span className="inline-flex items-center gap-1">
                        {label}
                        <SortIcon column={key} sortKey={sortKey} sortDir={sortDir} />
                      </span>
                    </th>
                  ))}
                  <th className="py-3 text-right font-medium" style={{ color: 'var(--color-text-muted)' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((deadline) => (
                  <tr
                    key={deadline.id}
                    className="border-b transition-colors hover:bg-surface-raised"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <td className="py-3.5 pr-4 font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {deadline.title}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                        {CATEGORY_ICONS[deadline.category]}
                        {CATEGORY_LABELS[deadline.category]}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4" style={{ color: 'var(--color-text-secondary)' }}>
                      {format(parseISO(deadline.date), 'd MMM yyyy')}
                    </td>
                    <td className="py-3.5 pr-4">
                      <CountdownTimer date={deadline.date} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <button
                        onClick={() => handleStatusClick(deadline)}
                        disabled={deadline.status === 'completed' || deadline.status === 'missed'}
                        className="transition-opacity hover:opacity-80 disabled:cursor-default disabled:hover:opacity-100"
                      >
                        {statusBadge(deadline)}
                      </button>
                    </td>
                    <td className="py-3.5 pr-4" style={{ color: 'var(--color-text-secondary)' }}>
                      {deadline.linked_goal_id && goalsMap[deadline.linked_goal_id]
                        ? goalsMap[deadline.linked_goal_id]
                        : '—'}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setEditingDeadline(deadline)}
                          className="rounded-md p-1.5 text-text-muted transition-colors hover:text-text-primary hover:bg-surface-raised"
                          aria-label="Edit deadline"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeletingDeadline(deadline)}
                          className="rounded-md p-1.5 text-text-muted transition-colors hover:text-danger hover:bg-surface-raised"
                          aria-label="Delete deadline"
                        >
                          <Trash2 size={14} />
                        </button>
                        <OverflowMenu
                          onMarkMissed={() => handleMarkMissed(deadline)}
                          onEdit={() => setEditingDeadline(deadline)}
                          onDelete={() => setDeletingDeadline(deadline)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Deadline">
        <DeadlineForm onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editingDeadline}
        onClose={() => setEditingDeadline(null)}
        title="Edit Deadline"
      >
        {editingDeadline && (
          <DeadlineForm
            deadline={editingDeadline}
            onSuccess={() => setEditingDeadline(null)}
            onCancel={() => setEditingDeadline(null)}
          />
        )}
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        open={!!deletingDeadline}
        onClose={() => setDeletingDeadline(null)}
        title="Delete Deadline"
      >
        <p className="mb-5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          This will permanently delete{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>{deletingDeadline?.title}</strong>.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setDeletingDeadline(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => void handleDelete()}
            disabled={deleteDeadline.isPending}
          >
            {deleteDeadline.isPending ? 'Deleting…' : 'Delete Deadline'}
          </Button>
        </div>
      </Modal>
    </PageTransition>
  )
}
