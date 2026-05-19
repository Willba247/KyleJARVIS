'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ChevronDown, X } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { useGoals } from '@/hooks/useGoals'
import { useCreateDeadline, useUpdateDeadline } from '@/hooks/useDeadlines'
import type { Deadline } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.string().min(1, 'Date is required'),
  category: z.enum(['exam', 'hospital_application', 'research', 'course', 'other']),
  linked_goal_id: z.string().nullable().optional(),
  notes: z.string().optional(),
})

export type DeadlineFormValues = z.infer<typeof schema>

const CATEGORY_LABELS: Record<DeadlineFormValues['category'], string> = {
  exam: 'Exam',
  hospital_application: 'Hospital Application',
  research: 'Research',
  course: 'Course',
  other: 'Other',
}

interface DeadlineFormProps {
  deadline?: Deadline
  onSuccess: () => void
  onCancel: () => void
}

interface GoalComboboxProps {
  value: string | null | undefined
  onChange: (id: string | null) => void
}

function GoalCombobox({ value, onChange }: GoalComboboxProps): JSX.Element {
  const { data: goals } = useGoals()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const activeGoals = (goals ?? []).filter((g) => g.status === 'active')
  const filtered = query
    ? activeGoals.filter((g) => g.title.toLowerCase().includes(query.toLowerCase()))
    : activeGoals

  const selectedGoal = activeGoals.find((g) => g.id === value)

  useEffect(() => {
    function handleClick(e: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSelect(id: string): void {
    onChange(id)
    setQuery('')
    setOpen(false)
  }

  function handleClear(): void {
    onChange(null)
    setQuery('')
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label className="text-sm font-medium text-text-secondary">Linked Goal</label>
      <div className="relative">
        {selectedGoal ? (
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary">
            <span className="truncate">{selectedGoal.title}</span>
            <button
              type="button"
              onClick={handleClear}
              className="ml-2 flex-shrink-0 text-text-muted hover:text-text-primary"
              aria-label="Clear linked goal"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              placeholder="Search active goals…"
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 pr-9 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-focus focus:ring-1 focus:ring-border-focus transition-colors"
            />
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
          </div>
        )}
      </div>

      {open && !selectedGoal && (
        <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-48 overflow-y-auto rounded-lg border border-border bg-surface shadow-lg">
          {filtered.length === 0 ? (
            <p className="px-3.5 py-2.5 text-sm text-text-muted">No active goals found</p>
          ) : (
            filtered.map((g) => (
              <button
                key={g.id}
                type="button"
                onMouseDown={() => handleSelect(g.id)}
                className="w-full px-3.5 py-2.5 text-left text-sm text-text-primary transition-colors hover:bg-surface-raised"
              >
                {g.title}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export function DeadlineForm({ deadline, onSuccess, onCancel }: DeadlineFormProps): JSX.Element {
  const createDeadline = useCreateDeadline()
  const updateDeadline = useUpdateDeadline()
  const isEdit = !!deadline

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DeadlineFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: deadline?.title ?? '',
      date: deadline?.date ?? '',
      category: deadline?.category ?? 'exam',
      linked_goal_id: deadline?.linked_goal_id ?? null,
      notes: deadline?.notes ?? '',
    },
  })

  const linkedGoalId = watch('linked_goal_id')

  async function onSubmit(values: DeadlineFormValues): Promise<void> {
    if (isEdit) {
      await updateDeadline.mutateAsync({
        id: deadline.id,
        title: values.title,
        date: values.date,
        category: values.category,
        linked_goal_id: values.linked_goal_id ?? null,
        notes: values.notes ?? null,
      })
    } else {
      await createDeadline.mutateAsync({
        title: values.title,
        date: values.date,
        category: values.category,
        linked_goal_id: values.linked_goal_id ?? null,
        notes: values.notes ?? null,
      })
    }
    onSuccess()
  }

  const isPending = createDeadline.isPending || updateDeadline.isPending

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
      <Input
        id="title"
        label="Title"
        placeholder="e.g. ANZCA Primary Exam"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="category" className="text-sm font-medium text-text-secondary">
          Category
        </label>
        <select
          id="category"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-border-focus focus:ring-1 focus:ring-border-focus"
          {...register('category')}
        >
          {(Object.entries(CATEGORY_LABELS) as [DeadlineFormValues['category'], string][]).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            )
          )}
        </select>
        {errors.category && <p className="text-xs text-danger">{errors.category.message}</p>}
      </div>

      <Input
        id="date"
        label="Date"
        type="date"
        error={errors.date?.message}
        {...register('date')}
      />

      <GoalCombobox
        value={linkedGoalId}
        onChange={(id) => setValue('linked_goal_id', id, { shouldDirty: true })}
      />

      <Textarea
        id="notes"
        label="Notes"
        placeholder="Optional notes…"
        rows={3}
        {...register('notes')}
      />

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={isPending}>
          {isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Deadline'}
        </Button>
      </div>
    </form>
  )
}
