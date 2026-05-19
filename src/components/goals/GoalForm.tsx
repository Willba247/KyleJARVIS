'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import type { Goal } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  timeframe: z.enum(['short', 'medium', 'long']),
  status: z.enum(['active', 'completed', 'paused']),
  target_date: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface GoalFormProps {
  defaultValues?: Partial<FormValues>
  onSubmit: (values: FormValues) => void | Promise<void>
  onCancel: () => void
  loading?: boolean
  submitLabel?: string
}

export function GoalForm({ defaultValues, onSubmit, onCancel, loading, submitLabel = 'Save' }: GoalFormProps): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      timeframe: 'short',
      status: 'active',
      ...defaultValues,
    },
  })

  const selectClass =
    'w-full rounded-lg border px-3.5 py-2.5 text-sm text-text-primary outline-none transition-colors bg-surface border-border focus:border-border-focus focus:ring-1 focus:ring-border-focus'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Title"
        placeholder="e.g. Complete airway management certification"
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description"
        placeholder="What does achieving this goal look like?"
        {...register('description')}
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-secondary">Timeframe</label>
          <select className={selectClass} {...register('timeframe')}>
            <option value="short">Short-term</option>
            <option value="medium">Medium-term</option>
            <option value="long">Long-term</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-secondary">Status</label>
          <select className={selectClass} {...register('status')}>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-text-secondary">Target date (optional)</label>
        <input
          type="date"
          className={selectClass}
          {...register('target_date')}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={loading}>
          {loading ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export type { FormValues as GoalFormValues }
