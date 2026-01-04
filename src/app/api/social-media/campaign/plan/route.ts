import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createCampaign } from '@/services/campaign-service'
import { createPostsBatch, CreatePostInput } from '@/services/post-service'
import { getCompanyById } from '@/services/company-service'
import { getInstagramProfileByCompanyId } from '@/services/instagram-service'
import {
  generateCampaignContent,
  createDefaultDayPlans,
  DayPlan,
} from '@/lib/campaign-generator'
import { AUTH_COOKIE_NAME } from '@/lib/constant'

// Increase timeout for AI generation
export const maxDuration = 120

type PlanRequest = {
  companyId: string
  weeklyTheme?: string
  useAI: boolean
  autoConfig?: boolean // If true, AI picks content types, categories, timing
  days?: DayPlan[]
}

/**
 * POST /api/social-media/campaign/plan
 * Create a draft campaign with AI-generated content
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PlanRequest

    if (!body.companyId) {
      return NextResponse.json(
        { message: 'companyId is required' },
        { status: 400 }
      )
    }

    // Get user ID from cookie
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    let userId: string
    try {
      const userData = JSON.parse(userCookie.value)
      userId = userData.uid
    } catch {
      return NextResponse.json(
        { message: 'Invalid user cookie' },
        { status: 401 }
      )
    }

    // Get company context
    const company = await getCompanyById(body.companyId)
    if (!company) {
      return NextResponse.json(
        { message: 'Company not found' },
        { status: 404 }
      )
    }

    // Get Instagram profile for context
    const instagramProfile = await getInstagramProfileByCompanyId(
      body.companyId
    )

    // Use provided days or create defaults (filter only enabled days)
    let dayPlans = body.days || createDefaultDayPlans()
    dayPlans = dayPlans.filter((d) => d.enabled !== false) // Keep enabled or undefined (default true)

    if (dayPlans.length === 0) {
      return NextResponse.json(
        { message: 'At least one day must be enabled' },
        { status: 400 }
      )
    }

    let weeklyTheme = body.weeklyTheme || ''
    let generatedDays = dayPlans.map((d) => ({
      ...d,
      caption: '',
      image_prompt: '',
    }))

    // Generate content with AI if requested
    if (body.useAI) {
      const generated = await generateCampaignContent(
        {
          brand: company.brand,
          industry: company.industry,
          website: company.website,
          biography: instagramProfile?.biography,
        },
        dayPlans,
        body.weeklyTheme,
        body.autoConfig // Pass autoConfig to let AI pick settings
      )

      weeklyTheme = generated.weekly_theme

      if (body.autoConfig) {
        // Full auto: use AI's choices for everything
        generatedDays = generated.days
      } else {
        // Manual config: keep user's content_types, post_category, best_time but use AI's captions/prompts
        generatedDays = generated.days.map((aiDay, i) => ({
          ...dayPlans[i],
          caption: aiDay.caption,
          image_prompt: aiDay.image_prompt,
        }))
      }
    }

    // Create campaign
    const campaign = await createCampaign({
      company_id: body.companyId,
      weekly_theme: weeklyTheme,
      status: 'draft',
      created_by_user_id: userId,
    })

    // Create posts for enabled days only
    const postsInput: CreatePostInput[] = generatedDays.map((day) => ({
      campaign_id: campaign.id,
      company_id: body.companyId,
      day_index: day.day_index,
      platform: 'instagram',
      content_types: day.content_types,
      post_category: day.post_category,
      caption: day.caption,
      image_prompt: day.image_prompt,
      best_time: day.best_time,
      active: false,
      status: 'draft',
    }))

    const posts = await createPostsBatch(postsInput)

    return NextResponse.json({
      success: true,
      weeklyTheme,
      days: generatedDays,
      campaign,
      posts,
    })
  } catch (error) {
    console.error('[Campaign Plan] Error:', error)
    return NextResponse.json(
      { message: 'Failed to create campaign plan' },
      { status: 500 }
    )
  }
}
