'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { Recommendation, RecommendationFeedback } from '@/types'

const supabase = getSupabaseBrowserClient()

async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  return user.id
}

export function useRecommendations() {
  return useQuery({
    queryKey: ['recommendations'],
    queryFn: async (): Promise<Recommendation[]> => {
      const userId = await getCurrentUserId()
      const { data, error } = await supabase
        .from('recommendations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Recommendation[]
    },
  })
}

export function useGenerateRecommendation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (): Promise<{ id: string; content: string }> => {
      const res = await fetch('/api/recommendations/generate', { method: 'POST' })
      if (!res.ok) {
        const body = (await res.json()) as { error?: string }
        throw new Error(body.error ?? 'Failed to generate recommendation')
      }
      return res.json() as Promise<{ id: string; content: string }>
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recommendations'] })
    },
  })
}

export function useSubmitFeedback() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      feedback,
    }: {
      id: string
      feedback: RecommendationFeedback
    }): Promise<void> => {
      const { error } = await supabase
        .from('recommendations')
        .update({ feedback })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recommendations'] })
    },
  })
}
