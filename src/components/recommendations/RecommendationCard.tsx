'use client'

import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { format, parseISO } from 'date-fns'
import { fadeUp } from '@/lib/animation'
import { FeedbackButtons } from './FeedbackButtons'
import type { Recommendation } from '@/types'

interface RecommendationCardProps {
  recommendation: Recommendation
}

export function RecommendationCard({ recommendation }: RecommendationCardProps): JSX.Element {
  return (
    <motion.div
      layout
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover={{ scale: 1.005 }}
      className="rounded-xl border p-5 bg-surface border-border hover:border-border-hover transition-colors"
    >
      <p className="mb-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
        {format(parseISO(recommendation.created_at), 'd MMM yyyy, h:mm a')}
      </p>

      <div
        className="prose prose-sm prose-invert max-w-none mb-4 text-sm leading-relaxed"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <ReactMarkdown>{recommendation.content}</ReactMarkdown>
      </div>

      <FeedbackButtons
        recommendationId={recommendation.id}
        currentFeedback={recommendation.feedback}
      />
    </motion.div>
  )
}
