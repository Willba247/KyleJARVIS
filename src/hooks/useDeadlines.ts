'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { Deadline } from '@/types'

const supabase = getSupabaseBrowserClient()

async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

export function useDeadlines() {
  return useQuery({
    queryKey: ['deadlines'],
    queryFn: async (): Promise<Deadline[]> => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('deadlines')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true })
      if (error) throw error
      return data
    },
  })
}

export function useDeadline(id: string) {
  return useQuery({
    queryKey: ['deadlines', id],
    queryFn: async (): Promise<Deadline> => {
      const { data, error } = await supabase
        .from('deadlines')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data
    },
    enabled: !!id,
  })
}

type CreateDeadlineInput = Pick<Deadline, 'title' | 'date' | 'category' | 'notes' | 'linked_goal_id'>

export function useCreateDeadline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateDeadlineInput): Promise<Deadline> => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('deadlines')
        .insert({ ...input, user_id: userId, status: 'upcoming' })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ['deadlines'] })
      const previous = queryClient.getQueryData<Deadline[]>(['deadlines'])
      const tempId = `temp-${Date.now()}`
      queryClient.setQueryData<Deadline[]>(['deadlines'], (old) => [
        ...(old ?? []),
        {
          id: tempId,
          user_id: '',
          status: 'upcoming',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...input,
        },
      ])
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['deadlines'], context.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['deadlines'] })
    },
  })
}

type UpdateDeadlineInput = Partial<Omit<Deadline, 'id' | 'user_id' | 'created_at' | 'updated_at'>> & { id: string }

export function useUpdateDeadline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: UpdateDeadlineInput): Promise<Deadline> => {
      const { data, error } = await supabase
        .from('deadlines')
        .update(input)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onMutate: async ({ id, ...input }) => {
      await queryClient.cancelQueries({ queryKey: ['deadlines'] })
      const previous = queryClient.getQueryData<Deadline[]>(['deadlines'])
      queryClient.setQueryData<Deadline[]>(['deadlines'], (old) =>
        (old ?? []).map((d) => (d.id === id ? { ...d, ...input } : d))
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['deadlines'], context.previous)
    },
    onSettled: (_data, _err, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ['deadlines'] })
      void queryClient.invalidateQueries({ queryKey: ['deadlines', id] })
    },
  })
}

export function useDeleteDeadline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.from('deadlines').delete().eq('id', id)
      if (error) throw error
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['deadlines'] })
    },
  })
}
