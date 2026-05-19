'use client'

import { format, parseISO, eachDayOfInterval, startOfDay, isToday } from 'date-fns'
import { EventCard } from './EventCard'
import type { CalendarEvent } from '@/types'

interface CalendarWidgetProps {
  events: CalendarEvent[]
}

export function CalendarWidget({ events }: CalendarWidgetProps): JSX.Element {
  const today = startOfDay(new Date())
  const end = new Date(today)
  end.setDate(end.getDate() + 6)

  const days = eachDayOfInterval({ start: today, end })

  const byDate = new Map<string, CalendarEvent[]>()
  for (const day of days) {
    byDate.set(format(day, 'yyyy-MM-dd'), [])
  }
  for (const event of events) {
    const key = format(parseISO(event.start_time), 'yyyy-MM-dd')
    if (byDate.has(key)) {
      byDate.get(key)!.push(event)
    }
  }

  return (
    <div className="space-y-6">
      {days.map((day) => {
        const key = format(day, 'yyyy-MM-dd')
        const dayEvents = byDate.get(key) ?? []
        const todayDay = isToday(day)

        return (
          <div key={key}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: todayDay ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
              >
                {todayDay ? 'Today' : format(day, 'EEE d MMM')}
              </span>
              {dayEvents.length > 0 && (
                <span
                  className="rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                  style={{
                    background: 'var(--color-accent-subtle)',
                    color: 'var(--color-accent)',
                  }}
                >
                  {dayEvents.length}
                </span>
              )}
            </div>

            {dayEvents.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                No events
              </p>
            ) : (
              <div className="space-y-2">
                {dayEvents.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
