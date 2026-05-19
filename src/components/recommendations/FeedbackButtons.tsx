'use client'

import { ThumbsUp, ThumbsDown, X } from 'lucide-react'
import { useSubmitFeedback } from '@/hooks/useRecommendations'
import { cn } from '@/lib/utils'
import type { RecommendationFeedback } from '@/types'

interface FeedbackButtonsProps {
  recommendationId: string
  currentFeedback: RecommendationFeedback | null
}

interface FeedbackOption {
  value: RecommendationFeedback
  icon: React.ReactNode
  label: string
  activeClass: string
}

const OPTIONS: FeedbackOption[] = [
  {
    value: 'positive',
    icon: <ThumbsUp size={14} />,
    label: 'Helpful',
    activeClass: 'text-success border-success/40 bg-success/10',
  },
  {
    value: 'negative',
    icon: <ThumbsDown size={14} />,
    label: 'Not helpful',
    activeClass: 'text-danger border-danger/40 bg-danger/10',
  },
  {
    value: 'dismissed',
    icon: <X size={14} />,
    label: 'Dismiss',
    activeClass: 'text-text-muted border-border bg-surface-raised',
  },
]

export function FeedbackButtons({ recommendationId, currentFeedback }: FeedbackButtonsProps): JSX.Element {
  const submitFeedback = useSubmitFeedback()
  const isLocked = currentFeedback !== null || submitFeedback.isPending

  function handleClick(feedback: RecommendationFeedback): void {
    if (isLocked) return
    void submitFeedback.mutateAsync({ id: recommendationId, feedback })
  }

  return (
    <div className="flex items-center gap-1.5">
      {OPTIONS.map(({ value, icon, label, activeClass }) => {
        const isActive = currentFeedback === value
        return (
          <button
            key={value}
            onClick={() => handleClick(value)}
            disabled={isLocked}
            aria-label={label}
            aria-pressed={isActive}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
              isActive
                ? activeClass
                : 'border-border text-text-muted hover:border-border-hover hover:text-text-primary',
              isLocked && !isActive && 'opacity-40 cursor-not-allowed'
            )}
          >
            {icon}
            {label}
          </button>
        )
      })}
    </div>
  )
}
