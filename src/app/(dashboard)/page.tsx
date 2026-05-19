'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Target, ChevronRight, CalendarClock, GraduationCap, Building2, FlaskConical, BookOpen, Calendar, PenLine, Sparkles, CalendarDays } from 'lucide-react'
import { format, parseISO, isToday, startOfDay, endOfDay } from 'date-fns'
import { PageTransition } from '@/components/layout/PageTransition'
import { Skeleton } from '@/components/ui/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { CountdownTimer } from '@/components/deadlines/CountdownTimer'
import { moodEmoji } from '@/components/diary/MoodPicker'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { useGoals } from '@/hooks/useGoals'
import { useDeadlines } from '@/hooks/useDeadlines'
import { useDiaryEntries } from '@/hooks/useDiary'
import { useRecommendations } from '@/hooks/useRecommendations'
import { useCalendarEvents, useIsCalendarConnected } from '@/hooks/useCalendar'
import type { Goal, DeadlineCategory } from '@/types'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const CATEGORY_ICONS: Record<DeadlineCategory, React.ReactNode> = {
  exam: <GraduationCap size={14} />,
  hospital_application: <Building2 size={14} />,
  research: <FlaskConical size={14} />,
  course: <BookOpen size={14} />,
  other: <Calendar size={14} />,
}

function GoalsWidget(): JSX.Element {
  const { data: goals, isLoading } = useGoals()

  const active = (goals ?? []).filter((g) => g.status === 'active').length
  const completed = (goals ?? []).filter((g) => g.status === 'completed').length
  const paused = (goals ?? []).filter((g) => g.status === 'paused').length
  const recent = (goals ?? []).slice(0, 3)

  const statusVariant: Record<Goal['status'], 'accent' | 'muted' | 'default'> = {
    active: 'accent',
    completed: 'muted',
    paused: 'default',
  }

  return (
    <div className="rounded-xl border p-5 bg-surface border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target size={16} style={{ color: 'var(--color-accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Goals</h3>
        </div>
        <Link href="/goals" className="text-xs transition-colors hover:text-accent" style={{ color: 'var(--color-text-muted)' }}>
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="flex gap-3">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <>
          <div className="flex gap-3 mb-4">
            {[
              { label: 'Active', count: active, color: 'var(--color-accent)' },
              { label: 'Done', count: completed, color: 'var(--color-success)' },
              { label: 'Paused', count: paused, color: 'var(--color-text-muted)' },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex-1 rounded-lg p-3 text-center bg-surface-raised">
                <p className="text-lg font-semibold" style={{ color }}>{count}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
              </div>
            ))}
          </div>

          {recent.length === 0 ? (
            <p className="text-sm text-center py-2" style={{ color: 'var(--color-text-muted)' }}>
              No goals yet —{' '}
              <Link href="/goals" className="underline" style={{ color: 'var(--color-accent)' }}>
                add one
              </Link>
            </p>
          ) : (
            <ul className="space-y-1.5">
              {recent.map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/goals/${g.id}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-surface-raised"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {g.title}
                      </span>
                      <Badge variant={statusVariant[g.status]}>
                        {g.status.charAt(0).toUpperCase() + g.status.slice(1)}
                      </Badge>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

function UpcomingDeadlinesWidget(): JSX.Element {
  const { data: deadlines, isLoading } = useDeadlines()

  const upcoming = (deadlines ?? [])
    .filter((d) => d.status === 'upcoming')
    .slice(0, 3)

  return (
    <div className="rounded-xl border p-5 bg-surface border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarClock size={16} style={{ color: 'var(--color-accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Upcoming Deadlines
          </h3>
        </div>
        <Link href="/deadlines" className="text-xs transition-colors hover:text-accent" style={{ color: 'var(--color-text-muted)' }}>
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : upcoming.length === 0 ? (
        <p className="text-sm py-2" style={{ color: 'var(--color-text-muted)' }}>
          No upcoming deadlines.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {upcoming.map((d) => (
            <li key={d.id}>
              <Link
                href="/deadlines"
                className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-surface-raised"
              >
                <span style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}>
                  {CATEGORY_ICONS[d.category]}
                </span>
                <span className="flex-1 text-sm truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {d.title}
                </span>
                <CountdownTimer date={d.date} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function getEntryPreview(content: Record<string, unknown>): string {
  try {
    const nodes = content.content as { type: string; content?: { text?: string }[] }[] | undefined
    if (!nodes) return ''
    return nodes
      .flatMap((n) => n.content?.map((c) => c.text ?? '') ?? [])
      .join(' ')
      .trim()
      .slice(0, 60)
  } catch {
    return ''
  }
}

function DiaryWidget(): JSX.Element {
  const { data: entries, isLoading } = useDiaryEntries()

  const latest = (entries ?? [])[0] ?? null
  const hasTodayEntry = (entries ?? []).some((e) => isToday(parseISO(e.date)))

  return (
    <div className="rounded-xl border p-5 bg-surface border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PenLine size={16} style={{ color: 'var(--color-accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Diary
          </h3>
        </div>
        <Link href="/diary" className="text-xs transition-colors hover:text-accent" style={{ color: 'var(--color-text-muted)' }}>
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-6 w-32" />
        </div>
      ) : latest ? (
        <div className="space-y-3">
          <Link
            href="/diary"
            className="block rounded-lg p-3 transition-colors hover:bg-surface-raised"
            style={{ border: '1px solid var(--color-border)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {format(parseISO(latest.date), 'd MMM yyyy')}
              </span>
              {latest.mood && (
                <span className="text-base leading-none">{moodEmoji(latest.mood)}</span>
              )}
            </div>
            {getEntryPreview(latest.content) && (
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {(() => { const p = getEntryPreview(latest.content); return p.length === 60 ? `${p}…` : p })()}
              </p>
            )}
          </Link>
          <Link
            href="/diary"
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {hasTodayEntry ? 'Continue today\'s entry →' : 'Write today\'s entry →'}
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            No entries yet.
          </p>
          <Link
            href="/diary"
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Write today&apos;s entry →
          </Link>
        </div>
      )}
    </div>
  )
}

function RecommendationsWidget(): JSX.Element {
  const { data: recommendations, isLoading } = useRecommendations()

  const latest = (recommendations ?? []).find((r) => r.feedback !== 'dismissed') ?? null

  const plainPreview = latest
    ? latest.content.replace(/[#*_~`>[\]]/g, '').slice(0, 120)
    : ''

  return (
    <div className="rounded-xl border p-5 bg-surface border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} style={{ color: 'var(--color-accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Latest Recommendation
          </h3>
        </div>
        <Link
          href="/recommendations"
          className="text-xs transition-colors hover:text-accent"
          style={{ color: 'var(--color-text-muted)' }}
        >
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : latest ? (
        <div className="space-y-2">
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {format(parseISO(latest.created_at), 'd MMM yyyy')}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {plainPreview.length === 120 ? `${plainPreview}…` : plainPreview}
          </p>
          <Link
            href="/recommendations"
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--color-accent)' }}
          >
            Read more →
          </Link>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            No recommendations yet.
          </p>
          <Link
            href="/recommendations"
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Generate →
          </Link>
        </div>
      )}
    </div>
  )
}

function CalendarTodayWidget(): JSX.Element {
  const { isConnected, isLoading: connLoading } = useIsCalendarConnected()

  const todayStart = startOfDay(new Date()).toISOString()
  const todayEnd = endOfDay(new Date()).toISOString()

  const { data: events, isLoading: eventsLoading } = useCalendarEvents(
    { from: todayStart, to: todayEnd },
    { enabled: isConnected }
  )

  const todayEvents = (events ?? []).slice(0, 3)
  const isLoading = connLoading || eventsLoading

  return (
    <div className="rounded-xl border p-5 bg-surface border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} style={{ color: 'var(--color-accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Today
          </h3>
        </div>
        <Link href="/calendar" className="text-xs transition-colors hover:text-accent" style={{ color: 'var(--color-text-muted)' }}>
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : !isConnected ? (
        <div className="space-y-1">
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Google Calendar not connected.
          </p>
          <a
            href="/api/auth/google"
            className="text-xs font-medium transition-colors"
            style={{ color: 'var(--color-accent)' }}
          >
            Connect Calendar →
          </a>
        </div>
      ) : todayEvents.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Clear day.
        </p>
      ) : (
        <ul className="space-y-2">
          {todayEvents.map((e) => (
            <li key={e.id} className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: 'var(--color-accent)' }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm" style={{ color: 'var(--color-text-primary)' }}>
                  {e.title}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {format(parseISO(e.start_time), 'h:mm a')}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function DashboardPage(): JSX.Element {
  const [firstName, setFirstName] = useState<string>('')

  useEffect(() => {
    async function loadUser(): Promise<void> {
      const supabase = getSupabaseBrowserClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const fullName: string | undefined = user.user_metadata?.full_name as string | undefined
      const email = user.email ?? ''

      if (fullName) {
        setFirstName(fullName.split(' ')[0] ?? fullName)
      } else {
        setFirstName(email.split('@')[0] ?? '')
      }
    }
    void loadUser()
  }, [])

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Greeting widget */}
        <div>
          <h2 className="text-2xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {getGreeting()}{firstName ? `, ${firstName}` : ''}.
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Here&apos;s your dashboard overview.
          </p>
        </div>

        <GoalsWidget />
        <UpcomingDeadlinesWidget />
        <DiaryWidget />
        <RecommendationsWidget />
        <CalendarTodayWidget />
      </div>
    </PageTransition>
  )
}
