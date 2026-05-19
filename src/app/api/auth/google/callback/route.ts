import { type NextRequest, NextResponse } from 'next/server'
import { createOAuth2Client } from '@/lib/google-calendar'
import { getSupabaseServerClient, getSupabaseServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error || !code) {
    return NextResponse.redirect(
      new URL(`/calendar?error=${error ?? 'missing_code'}`, request.url)
    )
  }

  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const auth = createOAuth2Client()
  const { tokens } = await auth.getToken(code)

  const serviceClient = getSupabaseServiceClient()
  const { data: { user: freshUser } } = await serviceClient.auth.admin.getUserById(user.id)

  const existingMeta = (freshUser?.user_metadata ?? {}) as Record<string, unknown>

  await serviceClient.auth.admin.updateUserById(user.id, {
    user_metadata: {
      ...existingMeta,
      google_access_token: tokens.access_token,
      google_refresh_token: tokens.refresh_token ?? existingMeta.google_refresh_token,
    },
  })

  return NextResponse.redirect(new URL('/calendar', request.url))
}
