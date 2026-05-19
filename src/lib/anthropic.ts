import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

interface DiaryEntryContext {
  date: string
  plainText: string
  mood: number | null
}

interface GoalContext {
  title: string
  timeframe: string
  description: string | null
}

interface DeadlineContext {
  title: string
  date: string
  category: string
}

interface PriorFeedbackContext {
  content: string
  feedback: 'positive' | 'negative' | 'dismissed'
}

interface RecommendationContext {
  diaryEntries: DiaryEntryContext[]
  activeGoals: GoalContext[]
  upcomingDeadlines: DeadlineContext[]
  priorFeedback: PriorFeedbackContext[]
}

export function buildRecommendationPrompt(context: RecommendationContext): string {
  const sections: string[] = []

  sections.push('## Recent Diary Entries (last 14)')
  if (context.diaryEntries.length === 0) {
    sections.push('No diary entries yet.')
  } else {
    sections.push(
      context.diaryEntries
        .map((e) => {
          const moodStr = e.mood ? ` | Mood: ${e.mood}/5` : ''
          return `**${e.date}**${moodStr}\n${e.plainText || '(no text)'}`
        })
        .join('\n\n')
    )
  }

  sections.push('\n## Active Goals')
  if (context.activeGoals.length === 0) {
    sections.push('No active goals.')
  } else {
    sections.push(
      context.activeGoals
        .map((g) => {
          const desc = g.description ? ` — ${g.description}` : ''
          return `- [${g.timeframe}] ${g.title}${desc}`
        })
        .join('\n')
    )
  }

  sections.push('\n## Upcoming Deadlines (next 60 days)')
  if (context.upcomingDeadlines.length === 0) {
    sections.push('No upcoming deadlines in the next 60 days.')
  } else {
    sections.push(
      context.upcomingDeadlines
        .map((d) => `- ${d.date} | ${d.category} | ${d.title}`)
        .join('\n')
    )
  }

  sections.push('\n## Prior Feedback (last 5 rated recommendations)')
  if (context.priorFeedback.length === 0) {
    sections.push('No prior feedback yet.')
  } else {
    sections.push(
      context.priorFeedback
        .map((f) => {
          const snippet = f.content.slice(0, 120) + (f.content.length > 120 ? '…' : '')
          return `[${f.feedback}] "${snippet}"`
        })
        .join('\n')
    )
  }

  return sections.join('\n')
}
