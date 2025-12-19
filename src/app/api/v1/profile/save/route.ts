import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import type { SaveProfilePayload } from '@/types'
import { createCompany } from '@/services/company-service'
import {
  createBrandDataDocument,
  createReportDocument,
} from '@/services/document-service'
import { createCompetitorsBatch } from '@/services/competitor-service'
import { createCompetitiveAnalysis } from '@/services/competitive-analysis-service'
import {
  createInstagramProfileFromApify,
  createInstagramPostsBatch,
} from '@/services/instagram-service'
import { instagramFetcher } from '@/agents/minis/InstagramFetcher'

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
    const userCookie = cookieStore.get('user')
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

    // Step 1: Create company record
    const company = await createCompany({
      name: body.companyName,
      website: body.companyWebsite,
      industry: body.companyIndustry,
      region: body.companyRegion || '',
      userId,
    })
    console.warn('[Profile Save] Company created:', company.id)

    const response: SaveProfileResponse = {
      success: true,
      companyId: company.id,
    }

    // Step 2: Upload brand data to storage and create document
    if (body.brandData && Object.keys(body.brandData).length > 0) {
      const brandDoc = await createBrandDataDocument(company.id, body.brandData)
      console.warn('[Profile Save] Brand data document created:', brandDoc.id)
    }

    // Step 3: Create report document
    if (body.reportContent) {
      const reportDoc = await createReportDocument(
        company.id,
        body.reportContent
      )
      response.documentId = reportDoc.id
      console.warn('[Profile Save] Report document created:', reportDoc.id)
    }

    // Step 4: Create competitor records
    if (body.competitors && body.competitors.length > 0) {
      const competitorsCreated = await createCompetitorsBatch(
        company.id,
        body.competitors
      )
      response.competitorsCreated = competitorsCreated
      console.warn('[Profile Save] Competitors created:', competitorsCreated)
    }

    // Step 5: Create competitive analysis
    if (body.competitorAnalysis) {
      const analysis = await createCompetitiveAnalysis(
        company.id,
        body.competitorAnalysis
      )
      response.competitiveAnalysisId = analysis.id
      console.warn('[Profile Save] Competitive analysis created:', analysis.id)
    }

    // Step 6: If Instagram link exists, fetch profile data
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
          // Step 7: Save Instagram profile
          const profile = await createInstagramProfileFromApify(
            company.id,
            instagramData
          )
          response.instagramProfileId = profile.id
          console.warn('[Profile Save] Instagram profile saved:', profile.id)

          // Step 8: Save Instagram posts if available
          const posts = (instagramData as Record<string, unknown>)
            .latestPosts as Array<Record<string, unknown>> | undefined
          if (posts && posts.length > 0) {
            const postsCreated = await createInstagramPostsBatch(
              profile.id,
              company.id,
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
