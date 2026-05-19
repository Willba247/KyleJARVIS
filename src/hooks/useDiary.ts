'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { Json } from '@/lib/supabase/types'
import type { DiaryEntry, MoodLevel } from '@/types'

const supabase = getSupabaseBrowserClient()

async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

function todayString(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function useDiaryEntries() {
  return useQuery({
    queryKey: ['diary'],
    queryFn: async (): Promise<DiaryEntry[]> => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
      if (error) throw error
      return data as DiaryEntry[]
    },
  })
}

export function useDiaryEntry(id: string) {
  return useQuery({
    queryKey: ['diary', id],
    queryFn: async (): Promise<DiaryEntry> => {
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as DiaryEntry
    },
    enabled: !!id,
  })
}

export function useCreateDiaryEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      content?: Record<string, unknown>
      mood?: MoodLevel | null
      tags?: string[]
      date?: string
    }): Promise<DiaryEntry> => {
      const userId = await getCurrentUserId()
      const date = input.date ?? todayString()

      // Application-layer guard: check for existing entry on this date
      const { data: existing } = await supabase
        .from('diary_entries')
        .select('id')
        .eq('user_id', userId)
        .eq('date', date)
        .maybeSingle()

      if (existing) {
        throw new Error(`An entry for ${date} already exists.`)
      }

      const { data, error } = await supabase
        .from('diary_entries')
        .insert({
          user_id: userId,
          date,
          content: (input.content ?? {}) as Json,
          mood: input.mood ?? null,
          tags: input.tags ?? [],
        })
        .select()
        .single()
      if (error) throw error
      return data as DiaryEntry
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['diary'] })
    },
  })
}

export function useUpdateDiaryEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      content,
      mood,
      tags,
    }: {
      id: string
      content?: Record<string, unknown>
      mood?: MoodLevel | null
      tags?: string[]
    }): Promise<DiaryEntry> => {
      const patch: { content?: Json; mood?: number | null; tags?: string[] } = {}
      if (content !== undefined) patch.content = content as Json
      if (mood !== undefined) patch.mood = mood
      if (tags !== undefined) patch.tags = tags
      const { data, error } = await supabase
        .from('diary_entries')
        .update(patch)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as DiaryEntry
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ['diary'] })
      void queryClient.invalidateQueries({ queryKey: ['diary', data.id] })
    },
  })
}

export function useDeleteDiaryEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.from('diary_entries').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['diary'] })
    },
  })
}
