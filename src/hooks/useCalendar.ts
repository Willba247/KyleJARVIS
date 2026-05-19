'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { CalendarEvent } from '@/types'

const supabase = getSupabaseBrowserClient()

const QUERY_KEY = 'calendar_events'

export function useCalendarEvents(
  dateRange: { from: string; to: string },
  options?: { enabled?: boolean }
): ReturnType<typeof useQuery<CalendarEvent[]>> {
  return useQuery<CalendarEvent[]>({
    queryKey: [QUERY_KEY, dateRange.from, dateRange.to],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .gte('start_time', dateRange.from)
        .lte('start_time', dateRange.to)
        .order('start_time', { ascending: true })

      if (error) throw new Error(error.message)
      return (data ?? []) as CalendarEvent[]
    },
  })
}

export function useSyncCalendar(): ReturnType<typeof useMutation<{ synced: number }, Error>> {
  const queryClient = useQueryClient()

  return useMutation<{ synced: number }, Error>({
    mutationFn: async () => {
      const res = await fetch('/api/calendar/sync', { method: 'POST' })
      const json = await res.json() as { synced?: number; error?: string }
      if (!res.ok) throw new Error(json.error ?? 'Sync failed')
      return { synced: json.synced ?? 0 }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    },
  })
}

export function useIsCalendarConnected(): { isConnected: boolean; isLoading: boolean } {
  const { data, isLoading } = useQuery<boolean>({
    queryKey: ['calendar_connected'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return false
      const meta = user.user_metadata as Record<string, unknown>
      return Boolean(meta.google_access_token)
    },
    staleTime: 60_000,
  })

  return { isConnected: data ?? false, isLoading }
}
