export type GoalStatus = 'active' | 'completed' | 'paused'
export type GoalTimeframe = 'short' | 'medium' | 'long'
export type GoalResourceType = 'course' | 'paper' | 'contact' | 'tool' | 'other'

export interface Goal {
  id: string
  user_id: string
  title: string
  description: string | null
  timeframe: GoalTimeframe
  status: GoalStatus
  target_date: string | null
  created_at: string
  updated_at: string
}

export interface Milestone {
  id: string
  goal_id: string
  user_id: string
  title: string
  completed: boolean
  created_at: string
  updated_at: string
}

export interface GoalResource {
  id: string
  goal_id: string
  user_id: string
  title: string
  url: string | null
  type: GoalResourceType
  notes: string | null
  created_at: string
}

export interface GoalWithDetails extends Goal {
  milestones: Milestone[]
  goal_resources: GoalResource[]
}

export type RecommendationFeedback = 'positive' | 'negative' | 'dismissed'

export interface Recommendation {
  id: string
  user_id: string
  content: string
  feedback: RecommendationFeedback | null
  created_at: string
  updated_at: string
}

export type MoodLevel = 1 | 2 | 3 | 4 | 5
export type DiaryTag = string

export interface DiaryEntry {
  id: string
  user_id: string
  date: string
  content: Record<string, unknown>
  mood: MoodLevel | null
  tags: DiaryTag[]
  created_at: string
  updated_at: string
}

export interface CalendarEvent {
  id: string
  user_id: string
  google_event_id: string
  title: string
  start_time: string
  end_time: string
  location: string | null
  description: string | null
  calendar_id: string | null
  color: string | null
  created_at: string
  updated_at: string
}

export type DeadlineStatus = 'upcoming' | 'submitted' | 'completed' | 'missed'
export type DeadlineCategory = 'exam' | 'hospital_application' | 'research' | 'course' | 'other'

export interface Deadline {
  id: string
  user_id: string
  title: string
  date: string
  category: DeadlineCategory
  status: DeadlineStatus
  notes: string | null
  linked_goal_id: string | null
  created_at: string
  updated_at: string
}
