import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import { saveInstagramConnection } from '@/services/instagram-service'
import {
  completeOAuthFlow,
  getConnectedInstagramAccounts,
  MetaApiError,
} from '@/services/meta-service'
import type { AuthUser } from '@/lib/auth-atoms'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  // Base URL for redirects
  const baseUrl = new URL(request.url).origin

  if (error) {
    console.error('[Facebook OAuth] User cancelled or error:', error)
    return NextResponse.redirect(
      new URL('/elvz/soshie?error=cancelled', baseUrl)
    )
  }

  if (!code) {
    return NextResponse.redirect(new URL('/elvz/soshie?error=no_code', baseUrl))
  }

  // Get current user from auth cookie
  const cookieStore = await cookies()
  const authCookie = cookieStore.get(AUTH_COOKIE_NAME)
  let userId: string | null = null

  if (authCookie?.value) {
    try {
      const userData = JSON.parse(authCookie.value) as AuthUser
      userId = userData.uid
    } catch {
      console.error('[Facebook OAuth] Failed to parse auth cookie')
    }
  }

  if (!userId) {
    return NextResponse.redirect(
      new URL('/login?error=not_authenticated', baseUrl)
    )
  }

  try {
    // 1. Complete OAuth flow (exchange code → short-lived → long-lived token)
    const longLivedToken = await completeOAuthFlow(code)

    // 2. Fetch pages with connected Instagram accounts
    const connectedAccounts =
      await getConnectedInstagramAccounts(longLivedToken)

    if (connectedAccounts.length === 0) {
      return NextResponse.redirect(
        new URL('/elvz/soshie?error=no_instagram', baseUrl)
      )
    }

    // 3. Save all connected accounts to Firebase
    for (const account of connectedAccounts) {
      await saveInstagramConnection({
        user_id: userId,
        instagram_user_id: account.instagram_business_account!.id,
        instagram_username: account.instagram_business_account!.username,
        page_name: account.name,
        page_token: account.access_token,
        user_token: longLivedToken,
        profile_picture_url:
          account.instagram_business_account!.profile_picture_url,
      })

      console.warn(
        '✅ Instagram Connected:',
        account.instagram_business_account!.username
      )
    }

    return NextResponse.redirect(new URL('/elvz/soshie?success=true', baseUrl))
  } catch (error) {
    if (error instanceof MetaApiError) {
      console.error('[Facebook OAuth] Meta API Error:', {
        message: error.message,
        code: error.code,
        type: error.type,
        fbTraceId: error.fbTraceId,
      })
    } else {
      console.error('[Facebook OAuth] Unexpected error:', error)
    }

    return NextResponse.redirect(
      new URL('/elvz/soshie?error=auth_failed', baseUrl)
    )
  }
}
