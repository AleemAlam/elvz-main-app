import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import { getInstagramConnectionById } from '@/services/instagram-service'
import {
  getWelcomeConfigByConnectionId,
  createWelcomeConfig,
  updateWelcomeConfig,
  DEFAULT_WELCOME_MESSAGE,
} from '@/services/welcome-message-service'
import type { AuthUser } from '@/lib/auth-atoms'

/**
 * GET /api/instagram/welcome-message?connectionId=xxx
 * Get welcome message config for a connection
 */
export async function GET(request: NextRequest) {
  try {
    const connectionId = request.nextUrl.searchParams.get('connectionId')

    if (!connectionId) {
      return NextResponse.json(
        { error: 'Connection ID is required' },
        { status: 400 }
      )
    }

    // Verify user is authenticated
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
    if (!connection || connection.user_id !== userId) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      )
    }

    // Get or create welcome config
    let config = await getWelcomeConfigByConnectionId(connectionId)

    if (!config) {
      // Create default config
      config = await createWelcomeConfig({
        connection_id: connectionId,
        user_id: userId,
        instagram_user_id: connection.instagram_user_id,
        message_template: DEFAULT_WELCOME_MESSAGE,
        enabled: false,
      })
    }

    return NextResponse.json({
      config: {
        id: config.id,
        enabled: config.enabled,
        message_template: config.message_template,
        messages_sent_count: config.messages_sent_count,
        last_check_at: config.last_check_at?.toDate?.()?.toISOString() || null,
      },
    })
  } catch (error) {
    console.error('[Welcome Message API] GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch welcome config' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/instagram/welcome-message
 * Update welcome message config
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { connectionId, enabled, messageTemplate } = body

    if (!connectionId) {
      return NextResponse.json(
        { error: 'Connection ID is required' },
        { status: 400 }
      )
    }

    // Verify user is authenticated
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
    if (!connection || connection.user_id !== userId) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      )
    }

    // Get or create welcome config
    let config = await getWelcomeConfigByConnectionId(connectionId)

    if (!config) {
      config = await createWelcomeConfig({
        connection_id: connectionId,
        user_id: userId,
        instagram_user_id: connection.instagram_user_id,
        message_template: messageTemplate || DEFAULT_WELCOME_MESSAGE,
        enabled: enabled ?? false,
      })
    } else {
      // Update existing config
      const updateData: { enabled?: boolean; message_template?: string } = {}

      if (typeof enabled === 'boolean') {
        updateData.enabled = enabled
      }
      if (typeof messageTemplate === 'string') {
        updateData.message_template = messageTemplate
      }

      config = await updateWelcomeConfig(config.id, updateData)
    }

    if (!config) {
      return NextResponse.json(
        { error: 'Failed to update config' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        enabled: config.enabled,
        message_template: config.message_template,
        messages_sent_count: config.messages_sent_count,
      },
    })
  } catch (error) {
    console.error('[Welcome Message API] POST error:', error)
    return NextResponse.json(
      { error: 'Failed to update welcome config' },
      { status: 500 }
    )
  }
}
