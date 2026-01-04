import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import {
  deleteInstagramConnection,
  getInstagramConnectionById,
} from '@/services/instagram-service'
import type { AuthUser } from '@/lib/auth-atoms'

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const connectionId = searchParams.get('id')

    if (!connectionId) {
      return NextResponse.json(
        { error: 'Connection ID is required' },
        { status: 400 }
      )
    }

    // Get current user from auth cookie
    const cookieStore = await cookies()
    const authCookie = cookieStore.get(AUTH_COOKIE_NAME)

    if (!authCookie?.value) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    let userId: string
    try {
      const userData = JSON.parse(authCookie.value) as AuthUser
      userId = userData.uid
    } catch {
      return NextResponse.json({ error: 'Invalid auth token' }, { status: 401 })
    }

    // Verify the connection belongs to the user
    const connection = await getInstagramConnectionById(connectionId)
    if (!connection) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      )
    }

    if (connection.user_id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Delete the connection
    await deleteInstagramConnection(connectionId)

    console.warn('🔌 Instagram Disconnected:', connection.instagram_username)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error disconnecting Instagram:', error)
    return NextResponse.json({ error: 'Failed to disconnect' }, { status: 500 })
  }
}
