import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getPostsByCampaignId } from '@/services/post-service'
import { AUTH_COOKIE_NAME } from '@/lib/constant'

/**
 * GET /api/social-media/campaign/posts?campaignId=xxx
 * Get all posts for a specific campaign
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const campaignId = searchParams.get('campaignId')

    if (!campaignId) {
      return NextResponse.json(
        { message: 'campaignId is required' },
        { status: 400 }
      )
    }

    // Verify user is authenticated
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // Get posts
    const posts = await getPostsByCampaignId(campaignId)

    return NextResponse.json({
      success: true,
      posts,
    })
  } catch (error) {
    console.error('[Campaign Posts] Error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}
