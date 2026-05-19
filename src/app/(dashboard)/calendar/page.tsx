'use client'

import { useState } from 'react'
import { format, addDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, parseISO, isSameDay, isSameMonth, isToday } from 'date-fns'
import { RefreshCw, Calendar, List, CalendarDays } from 'lucide-react'
import { PageTransition } from '@/components/layout/PageTransition'
import { PageHeader } from '@/components/layout/PageHeader'
import { EventCard } from '@/components/calendar/EventCard'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCalendarEvents, useSyncCalendar, useIsCalendarConnected } from '@/hooks/useCalendar'

function ConnectPrompt(): JSX.Element {
  return (
    <EmptyState
      icon={CalendarDays}
      heading="Connect Google Calendar"
      description="Sync your calendar events to see them alongside your goals and deadlines."
      action={{ label: 'Connect Google Calendar', onClick: () => { window.location.href = '/api/auth/google' } }}
    />
  )
}

function MonthGrid({ events, month }: { events: { start_time: string; id: string }[]; month: Date }): JSX.Element {
  const monthStart = startOfMonth(month)
  const monthEnd = endOfMonth(month)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calStart, end: calEnd })

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 text-center">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <p key={d} className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            {d}
          </p>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px rounded-lg overflow-hidden" style={{ background: 'var(--color-border)' }}>
        {days.map((day) => {
          const hasEvents = events.some((e) => isSameDay(parseISO(e.start_time), day))
          const inMonth = isSameMonth(day, month)
          const today = isToday(day)

          return (
            <div
              key={day.toISOString()}
              className="flex flex-col items-center py-2 gap-1"
              style={{ background: 'var(--color-surface)' }}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                  today ? 'font-bold' : ''
                }`}
                style={{
                  background: today ? 'var(--color-accent)' : 'transparent',
                  color: today
                    ? '#fff'
                    : inMonth
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)',
                }}
              >
                {format(day, 'd')}
              </span>
              {hasEvents && (
                <span
                  className="h-1 w-1 rounded-full"
                  style={{ background: 'var(--color-accent)' }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

type ViewMode = 'month' | 'agenda'

export default function CalendarPage(): JSX.Element {
  const { isConnected, isLoading: connLoading } = useIsCalendarConnected()
  const [view, setView] = useState<ViewMode>('agenda')
  const [month] = useState(() => new Date())
  const [lastSynced, setLastSynced] = useState<Date | null>(null)

  const today = new Date()
  const from = format(today, 'yyyy-MM-dd') + 'T00:00:00Z'
  const to = format(addDays(today, 30), 'yyyy-MM-dd') + 'T23:59:59Z'

  const { data: events, isLoading: eventsLoading } = useCalendarEvents({ from, to })
  const sync = useSyncCalendar()

  async function handleSync(): Promise<void> {
    await sync.mutateAsync()
    setLastSynced(new Date())
  }

  if (connLoading) {
    return (
      <PageTransition>
        <div className="space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </PageTransition>
    )
  }

  if (!isConnected) {
    return (
      <PageTransition>
        <ConnectPrompt />
      </PageTransition>
    )
  }

  const syncButton = (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void handleSync()}
        disabled={sync.isPending}
      >
        <RefreshCw size={14} className={sync.isPending ? 'animate-spin' : ''} />
        {sync.isPending ? 'Syncing…' : 'Sync Now'}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setView(view === 'month' ? 'agenda' : 'month')}
      >
        {view === 'month' ? <List size={14} /> : <Calendar size={14} />}
        {view === 'month' ? 'Agenda' : 'Month'}
      </Button>
    </div>
  )

  return (
    <PageTransition>
      <div className="space-y-4">
        <PageHeader
          title="Calendar"
          description="Your schedule at a glance."
          action={syncButton}
        />

        {lastSynced && (
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Last synced: {format(lastSynced, 'd MMM yyyy, h:mm a')}
          </p>
        )}

        {sync.isError && (
          <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
            {sync.error instanceof Error ? sync.error.message : 'Sync failed. Please try again.'}
          </p>
        )}

        {eventsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : (events ?? []).length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            heading="No events"
            description="No events found for this period. Try syncing to pull the latest from Google Calendar."
            action={{ label: 'Sync Now', onClick: () => void handleSync() }}
          />
        ) : view === 'month' ? (
          <div className="rounded-xl border p-5 bg-surface border-border">
            <p className="mb-4 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {format(month, 'MMMM yyyy')}
            </p>
            <MonthGrid events={events ?? []} month={month} />
          </div>
        ) : (
          <div className="rounded-xl border p-5 bg-surface border-border space-y-4">
            {(events ?? []).map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
