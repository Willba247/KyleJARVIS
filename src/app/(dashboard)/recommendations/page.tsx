'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { PageTransition } from '@/components/layout/PageTransition'
import { PageHeader } from '@/components/layout/PageHeader'
import { RecommendationCard } from '@/components/recommendations/RecommendationCard'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useRecommendations, useGenerateRecommendation } from '@/hooks/useRecommendations'

const LS_KEY = 'last-recommendation-ts'
const COOLDOWN_MS = 60 * 60 * 1000 // 1 hour

function getRemainingMinutes(lastTs: number): number {
  return Math.ceil((COOLDOWN_MS - (Date.now() - lastTs)) / 60000)
}

function TableSkeleton(): JSX.Element {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-48 w-full rounded-xl" />
      ))}
    </div>
  )
}

export default function RecommendationsPage(): JSX.Element {
  const { data: recommendations, isLoading } = useRecommendations()
  const generate = useGenerateRecommendation()

  const [cooldownMinutes, setCooldownMinutes] = useState<number | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) {
      const ts = parseInt(raw, 10)
      const remaining = getRemainingMinutes(ts)
      if (remaining > 0) setCooldownMinutes(remaining)
    }
  }, [])

  async function handleGenerate(): Promise<void> {
    await generate.mutateAsync()
    localStorage.setItem(LS_KEY, String(Date.now()))
    setCooldownMinutes(60)
  }

  // Dismiss cards are filtered out from the visible list client-side
  const visible = (recommendations ?? []).filter((r) => r.feedback !== 'dismissed')

  const generateButton = (
    <Button
      variant="primary"
      size="sm"
      onClick={() => void handleGenerate()}
      disabled={generate.isPending || cooldownMinutes !== null}
    >
      <Sparkles size={14} />
      {generate.isPending
        ? 'Generating…'
        : cooldownMinutes !== null
        ? `Available in ${cooldownMinutes}m`
        : 'Generate New'}
    </Button>
  )

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Recommendations"
          description="AI-powered career guidance based on your diary, goals, and deadlines."
          action={generateButton}
        />

        {generate.isError && (
          <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
            {generate.error instanceof Error ? generate.error.message : 'Generation failed. Please try again.'}
          </p>
        )}

        {isLoading ? (
          <TableSkeleton />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            heading="No recommendations yet"
            description="Write a few diary entries and set some goals, then generate your first recommendation."
            action={{ label: 'Generate', onClick: () => void handleGenerate() }}
          />
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {visible.map((rec) => (
                <RecommendationCard key={rec.id} recommendation={rec} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
