'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookMarked, Trash2, Plus, ChevronDown, ChevronUp } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { fadeUp } from '@/lib/animation'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { useCreateResource, useDeleteResource } from '@/hooks/useGoals'
import type { GoalResource, GoalResourceType } from '@/types'

const resourceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  url: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  type: z.enum(['course', 'paper', 'contact', 'tool', 'other']),
  notes: z.string().optional(),
})

type ResourceFormValues = z.infer<typeof resourceSchema>

const typeLabels: Record<GoalResourceType, string> = {
  course: 'Course',
  paper: 'Paper',
  contact: 'Contact',
  tool: 'Tool',
  other: 'Other',
}

function ResourceCard({ resource, goalId }: { resource: GoalResource; goalId: string }): JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const deleteResource = useDeleteResource()

  return (
    <motion.div
      layout
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="group relative rounded-lg border p-4 transition-colors bg-surface border-border hover:border-border-hover"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {resource.url ? (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium hover:underline"
                style={{ color: 'var(--color-accent)' }}
                onClick={(e) => e.stopPropagation()}
              >
                {resource.title}
              </a>
            ) : (
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                {resource.title}
              </span>
            )}
            <Badge variant="default">{typeLabels[resource.type]}</Badge>
          </div>

          {resource.notes && (
            <div className="mt-1.5">
              <p
                className="text-sm"
                style={{
                  color: 'var(--color-text-secondary)',
                  display: '-webkit-box',
                  WebkitLineClamp: expanded ? 'unset' : 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: expanded ? 'visible' : 'hidden',
                }}
              >
                {resource.notes}
              </p>
              <button
                onClick={() => setExpanded((v) => !v)}
                className="mt-0.5 flex items-center gap-0.5 text-xs"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {expanded ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show more</>}
              </button>
            </div>
          )}
        </div>

        {/* Delete with inline confirmation popover */}
        <div className="relative flex-shrink-0">
          {confirmDelete ? (
            <div
              className="absolute right-0 top-0 z-10 flex items-center gap-1.5 rounded-lg border p-2 shadow-lg"
              style={{ backgroundColor: 'var(--color-surface-raised)', borderColor: 'var(--color-border)' }}
            >
              <span className="text-xs whitespace-nowrap" style={{ color: 'var(--color-text-secondary)' }}>Delete?</span>
              <button
                className="text-xs font-medium px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--color-danger)', color: '#fff' }}
                onClick={() => deleteResource.mutate({ id: resource.id, goalId })}
              >
                Yes
              </button>
              <button
                className="text-xs px-2 py-0.5 rounded"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={() => setConfirmDelete(false)}
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
              style={{ color: 'var(--color-text-muted)' }}
              aria-label="Delete resource"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

interface ResourceListProps {
  goalId: string
  resources: GoalResource[]
}

export function ResourceList({ goalId, resources }: ResourceListProps): JSX.Element {
  const [showForm, setShowForm] = useState(false)
  const createResource = useCreateResource()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResourceFormValues>({
    resolver: zodResolver(resourceSchema),
    defaultValues: { type: 'other' },
  })

  async function onSubmit(values: ResourceFormValues): Promise<void> {
    await createResource.mutateAsync({
      goal_id: goalId,
      title: values.title,
      url: values.url || null,
      type: values.type,
      notes: values.notes || null,
    })
    reset()
    setShowForm(false)
  }

  const selectClass =
    'w-full rounded-lg border px-3.5 py-2.5 text-sm text-text-primary outline-none transition-colors bg-surface border-border focus:border-border-focus focus:ring-1 focus:ring-border-focus'

  if (resources.length === 0 && !showForm) {
    return (
      <EmptyState
        icon={BookMarked}
        heading="No resources yet"
        description="Add courses, papers, contacts, or tools to support this goal."
        action={{ label: 'Add Resource', onClick: () => setShowForm(true) }}
      />
    )
  }

  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {resources.map((r) => (
          <ResourceCard key={r.id} resource={r} goalId={goalId} />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {showForm ? (
          <motion.form
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit="exit"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3 rounded-xl border p-4 bg-surface-raised border-border"
          >
            <Input
              label="Title"
              placeholder="Resource name"
              error={errors.title?.message}
              {...register('title')}
            />
            <Input
              label="URL (optional)"
              placeholder="https://"
              error={errors.url?.message}
              {...register('url')}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">Type</label>
              <select className={selectClass} {...register('type')}>
                <option value="course">Course</option>
                <option value="paper">Paper</option>
                <option value="contact">Contact</option>
                <option value="tool">Tool</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Textarea label="Notes (optional)" placeholder="Any notes…" {...register('notes')} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => { setShowForm(false); reset() }}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createResource.isPending}>
                {createResource.isPending ? 'Adding…' : 'Add Resource'}
              </Button>
            </div>
          </motion.form>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setShowForm(true)}>
            <Plus size={14} />
            Add Resource
          </Button>
        )}
      </AnimatePresence>
    </div>
  )
}
