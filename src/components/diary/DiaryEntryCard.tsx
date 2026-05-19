import { format, parseISO } from 'date-fns'
import { cn } from '@/lib/utils'
import { moodEmoji } from './MoodPicker'
import type { DiaryEntry } from '@/types'

function getPlainTextPreview(content: Record<string, unknown>): string {
  try {
    const nodes = content.content as { type: string; content?: { text?: string }[] }[] | undefined
    if (!nodes) return ''
    const text = nodes
      .flatMap((node) =>
        node.content?.map((child) => child.text ?? '') ?? []
      )
      .join(' ')
      .trim()
    return text.slice(0, 60)
  } catch {
    return ''
  }
}

interface DiaryEntryCardProps {
  entry: DiaryEntry
  selected: boolean
  onClick: () => void
}

export function DiaryEntryCard({ entry, selected, onClick }: DiaryEntryCardProps): JSX.Element {
  const preview = getPlainTextPreview(entry.content)

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full rounded-lg border p-3 text-left transition-colors',
        selected
          ? 'border-border-focus bg-accent-subtle'
          : 'border-border bg-surface hover:border-border-hover hover:bg-surface-raised'
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {format(parseISO(entry.date), 'd MMM yyyy')}
        </span>
        {entry.mood && (
          <span className="text-base leading-none">{moodEmoji(entry.mood)}</span>
        )}
      </div>

      {preview && (
        <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {preview}{preview.length === 60 ? '…' : ''}
        </p>
      )}

      {entry.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {entry.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full px-1.5 py-0.5 text-xs"
              style={{ backgroundColor: 'var(--color-surface-raised)', color: 'var(--color-text-muted)' }}
            >
              {tag}
            </span>
          ))}
          {entry.tags.length > 3 && (
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              +{entry.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </button>
  )
}
