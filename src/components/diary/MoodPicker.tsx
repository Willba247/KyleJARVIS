'use client'

import { motion } from 'framer-motion'
import type { MoodLevel } from '@/types'

interface MoodOption {
  level: MoodLevel
  emoji: string
  label: string
}

const MOODS: MoodOption[] = [
  { level: 1, emoji: '😴', label: 'Exhausted' },
  { level: 2, emoji: '😔', label: 'Low' },
  { level: 3, emoji: '😐', label: 'Neutral' },
  { level: 4, emoji: '🙂', label: 'Good' },
  { level: 5, emoji: '😄', label: 'Excellent' },
]

interface MoodPickerProps {
  value: MoodLevel | null
  onChange: (mood: MoodLevel) => void
}

export function MoodPicker({ value, onChange }: MoodPickerProps): JSX.Element {
  return (
    <div className="flex items-center gap-1">
      {MOODS.map(({ level, emoji, label }) => {
        const selected = value === level
        return (
          <motion.button
            key={level}
            type="button"
            onClick={() => onChange(level)}
            title={label}
            whileHover={{ scale: 1.15 }}
            animate={{ scale: selected ? 1.2 : 1 }}
            transition={{ duration: 0.15 }}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-xl transition-colors"
            style={{
              backgroundColor: selected ? 'var(--color-accent-subtle)' : 'transparent',
              border: selected ? '1px solid var(--color-border-focus)' : '1px solid transparent',
              filter: selected ? 'none' : 'grayscale(40%)',
              opacity: selected ? 1 : 0.6,
            }}
            aria-label={label}
            aria-pressed={selected}
          >
            {emoji}
          </motion.button>
        )
      })}
    </div>
  )
}

export function moodEmoji(level: MoodLevel | null): string {
  if (!level) return '—'
  return MOODS.find((m) => m.level === level)?.emoji ?? '—'
}
