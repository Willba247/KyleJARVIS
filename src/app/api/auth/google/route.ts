import { NextResponse } from 'next/server'
import { createOAuth2Client } from '@/lib/google-calendar'

export function GET(): NextResponse {
  const auth = createOAuth2Client()

  const url = auth.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar.readonly'],
    prompt: 'consent',
  })

  return NextResponse.redirect(url)
}
