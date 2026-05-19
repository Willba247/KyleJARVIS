'use client'

import { format, parseISO } from 'date-fns'
import { MapPin } from 'lucide-react'
import type { CalendarEvent } from '@/types'

interface EventCardProps {
  event: CalendarEvent
}

const COLOUR_MAP: Record<string, string> = {
  '1': '#7986cb',
  '2': '#33b679',
  '3': '#8e24aa',
  '4': '#e67c73',
  '5': '#f6c026',
  '6': '#f5511d',
  '7': '#039be5',
  '8': '#616161',
  '9': '#3f51b5',
  '10': '#0b8043',
  '11': '#d60000',
}

function getColour(colourId: string | null): string {
  if (!colourId) return 'var(--color-accent)'
  return COLOUR_MAP[colourId] ?? 'var(--color-accent)'
}

export function EventCard({ event }: EventCardProps): JSX.Element {
  const start = parseISO(event.start_time)
  const end = parseISO(event.end_time)
  const colour = getColour(event.color)

  return (
    <div className="flex items-start gap-3 rounded-lg p-3 bg-surface-raised">
      <div
        className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: colour }}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
          {event.title}
        </p>
        <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {format(start, 'h:mm a')} – {format(end, 'h:mm a')}
        </p>
        {event.location && (
          <div className="mt-1 flex items-center gap-1">
            <MapPin size={11} style={{ color: 'var(--color-text-muted)' }} />
            <p className="truncate text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {event.location}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
