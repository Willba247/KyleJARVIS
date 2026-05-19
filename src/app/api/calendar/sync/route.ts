import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getAuthClient, listUpcomingEvents } from '@/lib/google-calendar'

export async function POST(): Promise<NextResponse> {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  let auth
  try {
    auth = await getAuthClient(user.id)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Calendar not connected'
    return NextResponse.json({ error: message }, { status: 400 })
  }

  let events
  try {
    events = await listUpcomingEvents(auth, 30)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch events'
    return NextResponse.json({ error: message }, { status: 502 })
  }

  if (events.length === 0) {
    return NextResponse.json({ synced: 0 })
  }

  const rows = events.map((e) => ({ ...e, user_id: user.id }))

  const { error: upsertError } = await supabase
    .from('calendar_events')
    .upsert(rows, { onConflict: 'google_event_id,user_id' })

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 })
  }

  return NextResponse.json({ synced: events.length })
}
