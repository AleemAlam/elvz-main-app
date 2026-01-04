import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import { saveInstagramConnection } from '@/services/instagram-service'
import type { AuthUser } from '@/lib/auth-atoms'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  // Base URL for redirects
  const baseUrl = new URL(request.url).origin

  if (error) {
    console.error('Facebook OAuth error:', error)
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
      console.error('Failed to parse auth cookie')
    }
  }

  if (!userId) {
    return NextResponse.redirect(
      new URL('/login?error=not_authenticated', baseUrl)
    )
  }

  try {
    // 1. Exchange Code for Short-Lived User Token
    const tokenRes = await fetch(
      'https://graph.facebook.com/v22.0/oauth/access_token?' +
        new URLSearchParams({
          client_id: process.env.NEXT_PUBLIC_FB_CLIENT_ID!,
          client_secret: process.env.FACEBOOK_APP_SECRET!,
          redirect_uri: process.env.NEXT_PUBLIC_FB_REDIRECT_URI!,
          code: code,
        })
    )

    if (!tokenRes.ok) {
      const errorData = await tokenRes.json()
      console.error('Token exchange error:', errorData)
      throw new Error('Failed to exchange code for token')
    }

    const tokenData = await tokenRes.json()
    const shortLivedToken = tokenData.access_token

    // 2. Exchange for Long-Lived User Token (Valid 60 days)
    const longLivedRes = await fetch(
      'https://graph.facebook.com/v22.0/oauth/access_token?' +
        new URLSearchParams({
          grant_type: 'fb_exchange_token',
          client_id: process.env.NEXT_PUBLIC_FB_CLIENT_ID!,
          client_secret: process.env.FACEBOOK_APP_SECRET!,
          fb_exchange_token: shortLivedToken,
        })
    )

    if (!longLivedRes.ok) {
      const errorData = await longLivedRes.json()
      console.error('Long-lived token error:', errorData)
      throw new Error('Failed to get long-lived token')
    }

    const longLivedData = await longLivedRes.json()
    const longLivedToken = longLivedData.access_token

    // 3. Fetch Pages & Linked Instagram Accounts
    const accountsRes = await fetch(
      'https://graph.facebook.com/v22.0/me/accounts?' +
        new URLSearchParams({
          access_token: longLivedToken,
          fields:
            'name,access_token,instagram_business_account{id,username,profile_picture_url}',
        })
    )

    if (!accountsRes.ok) {
      const errorData = await accountsRes.json()
      console.error('Accounts fetch error:', errorData)
      throw new Error('Failed to fetch accounts')
    }

    const accountsData = await accountsRes.json()

    // Filter for pages that have an Instagram account connected
    const connectedAccounts = accountsData.data.filter(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (page: any) => page.instagram_business_account
    )

    if (connectedAccounts.length === 0) {
      return NextResponse.redirect(
        new URL('/elvz/soshie?error=no_instagram', baseUrl)
      )
    }

    // 4. Save all connected accounts to Firebase
    for (const account of connectedAccounts) {
      await saveInstagramConnection({
        user_id: userId,
        instagram_user_id: account.instagram_business_account.id,
        instagram_username: account.instagram_business_account.username,
        page_name: account.name,
        page_token: account.access_token,
        user_token: longLivedToken,
        profile_picture_url:
          account.instagram_business_account.profile_picture_url,
      })

      console.warn(
        '✅ Instagram Connected:',
        account.instagram_business_account.username
      )
    }

    return NextResponse.redirect(new URL('/elvz/soshie?success=true', baseUrl))
  } catch (error) {
    console.error('Facebook OAuth callback error:', error)
    return NextResponse.redirect(
      new URL('/elvz/soshie?error=auth_failed', baseUrl)
    )
  }
}
