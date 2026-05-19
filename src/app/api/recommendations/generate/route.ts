import { NextResponse } from 'next/server'
import { addDays, format } from 'date-fns'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { anthropic, buildRecommendationPrompt } from '@/lib/anthropic'

const SYSTEM_PROMPT = `You are a career advisor for a 5th-year Australian medical student who is targeting
a career in anaesthetics, specifically at Monash Heart Hospital.

You have access to their recent journal entries, active goals, upcoming deadlines,
and their feedback on your previous suggestions.

Your job is to generate one clear, specific, actionable recommendation for what
they should focus on or do next to advance their career in anaesthetics.

Rules:
- Be specific. Not "consider doing research" but "your rotation notes mention airways
  three times this week — now is a good time to look into the ANZCA airways elective."
- Reference their actual diary content and goals where relevant.
- Keep the recommendation to 2–4 short paragraphs.
- Do not repeat recommendations the user has already marked as negative or dismissed.
- Tone: warm, direct, like a trusted senior colleague.`

function extractPlainText(content: Record<string, unknown>): string {
  try {
    const nodes = content.content as { type: string; content?: { text?: string }[] }[] | undefined
    if (!nodes) return ''
    return nodes
      .flatMap((n) => n.content?.map((c) => c.text ?? '') ?? [])
      .join(' ')
      .trim()
  } catch {
    return ''
  }
}

export async function POST(): Promise<NextResponse> {
  try {
    const supabase = getSupabaseServerClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = user.id
    const cutoffDate = format(addDays(new Date(), 60), 'yyyy-MM-dd')

    // Fetch all context in parallel
    const [diaryRes, goalsRes, deadlinesRes, feedbackRes] = await Promise.all([
      supabase
        .from('diary_entries')
        .select('date, content, mood')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .limit(14),
      supabase
        .from('goals')
        .select('title, timeframe, description')
        .eq('user_id', userId)
        .neq('status', 'completed'),
      supabase
        .from('deadlines')
        .select('title, date, category')
        .eq('user_id', userId)
        .eq('status', 'upcoming')
        .lte('date', cutoffDate)
        .order('date', { ascending: true }),
      supabase
        .from('recommendations')
        .select('content, feedback')
        .eq('user_id', userId)
        .not('feedback', 'is', null)
        .order('created_at', { ascending: false })
        .limit(5),
    ])

    if (diaryRes.error) return NextResponse.json({ error: diaryRes.error.message }, { status: 500 })
    if (goalsRes.error) return NextResponse.json({ error: goalsRes.error.message }, { status: 500 })
    if (deadlinesRes.error) return NextResponse.json({ error: deadlinesRes.error.message }, { status: 500 })
    if (feedbackRes.error) return NextResponse.json({ error: feedbackRes.error.message }, { status: 500 })

    const context = {
      diaryEntries: (diaryRes.data ?? []).map((e) => ({
        date: e.date,
        plainText: extractPlainText(e.content as Record<string, unknown>),
        mood: e.mood,
      })),
      activeGoals: (goalsRes.data ?? []).map((g) => ({
        title: g.title,
        timeframe: g.timeframe,
        description: g.description,
      })),
      upcomingDeadlines: (deadlinesRes.data ?? []).map((d) => ({
        title: d.title,
        date: d.date,
        category: d.category,
      })),
      priorFeedback: (feedbackRes.data ?? []).map((r) => ({
        content: r.content,
        feedback: r.feedback as 'positive' | 'negative' | 'dismissed',
      })),
    }

    const userMessage = buildRecommendationPrompt(context)

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    })

    const textBlock = message.content.find((b) => b.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      return NextResponse.json({ error: 'No text response from AI' }, { status: 500 })
    }

    const { data: inserted, error: insertError } = await supabase
      .from('recommendations')
      .insert({ user_id: userId, content: textBlock.text, feedback: null })
      .select('id, content')
      .single()

    if (insertError || !inserted) {
      return NextResponse.json({ error: insertError?.message ?? 'Insert failed' }, { status: 500 })
    }

    return NextResponse.json({ id: inserted.id, content: inserted.content })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
