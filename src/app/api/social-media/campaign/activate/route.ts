import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCampaignById, activateCampaign } from '@/services/campaign-service'
import { getPostsByCampaignId, activatePosts } from '@/services/post-service'
import { AUTH_COOKIE_NAME } from '@/lib/constant'

type ActivateRequest = {
  campaignId: string
  startDate: string // ISO date string
}

/**
 * POST /api/social-media/campaign/activate
 * Activate a campaign and its posts
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ActivateRequest

    if (!body.campaignId || !body.startDate) {
      return NextResponse.json(
        { message: 'campaignId and startDate are required' },
        { status: 400 }
      )
    }

    // Verify user is authenticated
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // Get campaign
    const campaign = await getCampaignById(body.campaignId)
    if (!campaign) {
      return NextResponse.json(
        { message: 'Campaign not found' },
        { status: 404 }
      )
    }

    // Get all posts for this campaign
    const posts = await getPostsByCampaignId(body.campaignId)
    const postIds = posts.map((p) => p.id)

    // Activate campaign
    const startDate = new Date(body.startDate)
    const updatedCampaign = await activateCampaign(body.campaignId, startDate)

    // Activate all posts
    const activatedCount = await activatePosts(postIds)

    // Fetch updated posts
    const updatedPosts = await getPostsByCampaignId(body.campaignId)

    return NextResponse.json({
      success: true,
      campaign: updatedCampaign,
      posts: updatedPosts,
      activatedPostsCount: activatedCount,
    })
  } catch (error) {
    console.error('[Campaign Activate] Error:', error)
    return NextResponse.json(
      { message: 'Failed to activate campaign' },
      { status: 500 }
    )
  }
}
