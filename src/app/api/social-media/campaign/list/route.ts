import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCampaignsByCompanyId } from '@/services/campaign-service'
import { getPostsByCampaignId } from '@/services/post-service'
import { AUTH_COOKIE_NAME } from '@/lib/constant'

/**
 * GET /api/social-media/campaign/list?companyId=xxx
 * Get all campaigns for a company with post counts
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')

    if (!companyId) {
      return NextResponse.json(
        { message: 'companyId is required' },
        { status: 400 }
      )
    }

    // Verify user is authenticated
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // Get campaigns
    const campaigns = await getCampaignsByCompanyId(companyId)

    // Get post counts for each campaign
    const campaignsWithCounts = await Promise.all(
      campaigns.map(async (campaign) => {
        const posts = await getPostsByCampaignId(campaign.id)
        const activePostsCount = posts.filter((p) => p.active).length
        return {
          ...campaign,
          total_posts: posts.length,
          active_posts: activePostsCount,
        }
      })
    )

    return NextResponse.json({
      success: true,
      campaigns: campaignsWithCounts,
    })
  } catch (error) {
    console.error('[Campaign List] Error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch campaigns' },
      { status: 500 }
    )
  }
}
