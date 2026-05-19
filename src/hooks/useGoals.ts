'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { Goal, GoalWithDetails, Milestone, GoalResource } from '@/types'

const supabase = getSupabaseBrowserClient()

async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

// ─── Goals ───────────────────────────────────────────────────────────────────

export function useGoals() {
  return useQuery({
    queryKey: ['goals'],
    queryFn: async (): Promise<Goal[]> => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useGoal(id: string) {
  return useQuery({
    queryKey: ['goals', id],
    queryFn: async (): Promise<GoalWithDetails> => {
      const { data, error } = await supabase
        .from('goals')
        .select('*, milestones(*), goal_resources(*)')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as GoalWithDetails
    },
    enabled: !!id,
  })
}

export function useCreateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Pick<Goal, 'title' | 'description' | 'timeframe' | 'status' | 'target_date'>) => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('goals')
        .insert({ ...input, user_id: userId })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}

export function useUpdateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<Goal> & { id: string }) => {
      const { data, error } = await supabase
        .from('goals')
        .update(input)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ['goals'] })
      void queryClient.invalidateQueries({ queryKey: ['goals', data.id] })
    },
  })
}

export function useDeleteGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('goals').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['goals'] })
    },
  })
}

// ─── Milestones ───────────────────────────────────────────────────────────────

export function useCreateMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ goalId, title }: { goalId: string; title: string }) => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('milestones')
        .insert({ goal_id: goalId, user_id: userId, title })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_data, { goalId }) => {
      void queryClient.invalidateQueries({ queryKey: ['goals', goalId] })
    },
  })
}

export function useToggleMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, completed, goalId }: Pick<Milestone, 'id' | 'completed'> & { goalId: string }) => {
      const { data, error } = await supabase
        .from('milestones')
        .update({ completed })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return { data, goalId }
    },
    onSuccess: ({ goalId }) => {
      void queryClient.invalidateQueries({ queryKey: ['goals', goalId] })
    },
  })
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, goalId }: { id: string; goalId: string }) => {
      const { error } = await supabase.from('milestones').delete().eq('id', id)
      if (error) throw error
      return goalId
    },
    onSuccess: (goalId) => {
      void queryClient.invalidateQueries({ queryKey: ['goals', goalId] })
    },
  })
}

// ─── Resources ────────────────────────────────────────────────────────────────

export function useCreateResource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Pick<GoalResource, 'goal_id' | 'title' | 'url' | 'type' | 'notes'>) => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('goal_resources')
        .insert({ ...input, user_id: userId })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: ['goals', input.goal_id] })
    },
  })
}

export function useDeleteResource() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, goalId }: { id: string; goalId: string }) => {
      const { error } = await supabase.from('goal_resources').delete().eq('id', id)
      if (error) throw error
      return goalId
    },
    onSuccess: (goalId) => {
      void queryClient.invalidateQueries({ queryKey: ['goals', goalId] })
    },
  })
}
