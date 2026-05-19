import { google } from 'googleapis'
import { getSupabaseServiceClient } from './supabase/server'
import type { CalendarEvent } from '@/types'

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!

export function createOAuth2Client(): InstanceType<typeof google.auth.OAuth2> {
  return new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI)
}

export async function getAuthClient(
  userId: string
): Promise<InstanceType<typeof google.auth.OAuth2>> {
  const supabase = getSupabaseServiceClient()

  const { data: { user }, error } = await supabase.auth.admin.getUserById(userId)
  if (error || !user) throw new Error('User not found')

  const meta = user.user_metadata as Record<string, unknown>
  const accessToken = meta.google_access_token as string | undefined
  const refreshToken = meta.google_refresh_token as string | undefined

  if (!accessToken || !refreshToken) {
    throw new Error('Google Calendar not connected')
  }

  const auth = createOAuth2Client()
  auth.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  })

  // Write refreshed tokens back to metadata
  auth.on('tokens', async (tokens) => {
    const update: Record<string, unknown> = {}
    if (tokens.access_token) update.google_access_token = tokens.access_token
    if (tokens.refresh_token) update.google_refresh_token = tokens.refresh_token
    if (Object.keys(update).length > 0) {
      await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { ...meta, ...update },
      })
    }
  })

  return auth
}

export async function listUpcomingEvents(
  auth: InstanceType<typeof google.auth.OAuth2>,
  days: number
): Promise<Omit<CalendarEvent, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'description' | 'calendar_id'>[]> {
  const calendar = google.calendar({ version: 'v3', auth })

  const timeMin = new Date().toISOString()
  const timeMax = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()

  const res = await calendar.events.list({
    calendarId: 'primary',
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 250,
  })

  const items = res.data.items ?? []

  return items
    .filter((e) => e.start?.dateTime || e.start?.date)
    .map((e) => ({
      google_event_id: e.id ?? '',
      title: e.summary ?? '(No title)',
      start_time: e.start?.dateTime ?? `${e.start?.date}T00:00:00Z`,
      end_time: e.end?.dateTime ?? `${e.end?.date}T00:00:00Z`,
      location: e.location ?? null,
      color: e.colorId ?? null,
    }))
}
