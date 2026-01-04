import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import type { SaveProfilePayload } from '@/types'
import { createCompany, SocialLink } from '@/services/company-service'
import { createCompanyDocument } from '@/services/document-service'
import { createCompetitorsBatch } from '@/services/competitor-service'
import { createCompetitiveAnalysis } from '@/services/competitive-analysis-service'
import {
  createInstagramProfileFromApify,
  createInstagramPostsBatch,
} from '@/services/instagram-service'
import { instagramFetcher } from '@/agents/minis/InstagramFetcher'
import { AUTH_COOKIE_NAME } from '@/lib/constant'

// Increase timeout for save operations
export const maxDuration = 180

type SaveProfileResponse = {
  success: boolean
  companyId: string
  documentId?: string
  competitorsCreated?: number
  competitiveAnalysisId?: string
  instagramProfileId?: string
}

/**
 * Extract username from social media URL
 */
function extractUsernameFromUrl(url: string): string {
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/').filter(Boolean)
    return pathParts[0] || ''
  } catch {
    return ''
  }
}

/**
 * Convert social links from frontend format to storage format
 */
function convertSocialLinks(
  links: SaveProfilePayload['socialLinks']
): SocialLink[] {
  if (!links || links.length === 0) return []

  return links.map((link) => ({
    name: link.platform,
    profileUsername: link.username || extractUsernameFromUrl(link.url),
    url: link.url,
  }))
}

/**
 * POST /api/v1/profile/save
 * Saves complete company profile to database
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SaveProfilePayload

    // Validate required fields
    if (!body.companyName || !body.companyWebsite || !body.companyIndustry) {
      return NextResponse.json(
        {
          message:
            'Missing required fields: companyName, companyWebsite, companyIndustry',
        },
        { status: 400 }
      )
    }

    // Get user ID from cookie
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json(
        { message: 'Unauthorized: User not authenticated' },
        { status: 401 }
      )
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

    console.warn('[Profile Save] Saving profile for:', body.companyName)

    // Step 1: Create company record with new schema
    const socialLinks = convertSocialLinks(body.socialLinks)
    const company = await createCompany({
      brand: body.companyName,
      website: body.companyWebsite,
      industry: body.companyIndustry,
      region: body.companyRegion || '',
      social: socialLinks,
      user_id: userId,
    })
    console.warn('[Profile Save] Company created:', company.id)

    const response: SaveProfileResponse = {
      success: true,
      companyId: company.id,
    }

    // Step 2: Create document with brand data and report in storage
    if (
      (body.brandData && Object.keys(body.brandData).length > 0) ||
      body.reportContent
    ) {
      const document = await createCompanyDocument(
        company.id,
        userId,
        body.brandData || {},
        body.reportContent || ''
      )
      response.documentId = document.id
      console.warn('[Profile Save] Document created:', document.id)
    }

    // Step 3: Create competitor records
    if (body.competitors && body.competitors.length > 0) {
      const competitorsCreated = await createCompetitorsBatch(
        company.id,
        userId,
        body.competitors
      )
      response.competitorsCreated = competitorsCreated
      console.warn('[Profile Save] Competitors created:', competitorsCreated)
    }

    // Step 4: Create competitive analysis
    if (body.competitorAnalysis) {
      const analysis = await createCompetitiveAnalysis(
        company.id,
        userId,
        body.competitorAnalysis
      )
      response.competitiveAnalysisId = analysis.id
      console.warn('[Profile Save] Competitive analysis created:', analysis.id)
    }

    // Step 5: If Instagram link exists, fetch profile data
    const instagramLink = body.socialLinks?.find(
      (link) => link.platform === 'instagram'
    )
    if (instagramLink?.url) {
      try {
        console.warn(
          '[Profile Save] Fetching Instagram profile:',
          instagramLink.url
        )

        const instagramData = await instagramFetcher({ url: instagramLink.url })

        if (instagramData) {
          // Step 6: Save Instagram profile
          const profile = await createInstagramProfileFromApify(
            company.id,
            userId,
            instagramData
          )
          response.instagramProfileId = profile.id
          console.warn('[Profile Save] Instagram profile saved:', profile.id)

          // Step 7: Save Instagram posts if available
          const posts = (instagramData as Record<string, unknown>)
            .latestPosts as Array<Record<string, unknown>> | undefined
          if (posts && posts.length > 0) {
            const postsCreated = await createInstagramPostsBatch(
              profile.id,
              company.id,
              userId,
              posts
            )
            console.warn('[Profile Save] Instagram posts saved:', postsCreated)
          }
        }
      } catch (error) {
        // Log but don't fail the entire save
        console.error(
          '[Profile Save] Instagram fetch failed (non-critical):',
          error
        )
      }
    }

    console.warn('[Profile Save] Profile saved successfully:', company.id)
    return NextResponse.json(response)
  } catch (error) {
    console.error('[Profile Save] Error:', error)
    return NextResponse.json(
      { message: 'Failed to save profile' },
      { status: 500 }
    )
  }
}
