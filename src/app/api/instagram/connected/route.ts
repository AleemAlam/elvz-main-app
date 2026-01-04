import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import { getInstagramConnectionsByUserId } from '@/services/instagram-service'
import type { AuthUser } from '@/lib/auth-atoms'

export async function GET(_request: NextRequest) {
  try {
    // Get current user from auth cookie
    const cookieStore = await cookies()
    const authCookie = cookieStore.get(AUTH_COOKIE_NAME)

    if (!authCookie?.value) {
      console.warn('[Instagram Connected] No auth cookie found')
      return NextResponse.json({ connections: [] })
    }

    let userId: string
    try {
      const userData = JSON.parse(authCookie.value) as AuthUser
      userId = userData.uid
      console.warn('[Instagram Connected] User ID:', userId)
    } catch {
      console.error('[Instagram Connected] Failed to parse auth cookie')
      return NextResponse.json({ connections: [] })
    }

    // Fetch connections from Firebase
    const connections = await getInstagramConnectionsByUserId(userId)
    console.warn('[Instagram Connected] Found connections:', connections.length)

    // Format for frontend
    const formattedConnections = connections.map((conn) => ({
      id: conn.id,
      instagram_username: conn.instagram_username,
      instagram_id: conn.instagram_user_id,
      page_name: conn.page_name,
      profile_picture_url: conn.profile_picture_url,
    }))

    return NextResponse.json({ connections: formattedConnections })
  } catch (error) {
    console.error('[Instagram Connected] Error:', error)
    return NextResponse.json({ connections: [] })
  }
}
