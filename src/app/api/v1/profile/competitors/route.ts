import { NextRequest, NextResponse } from 'next/server'
import type { CompetitorAnalysisData } from '@/types'
import { competitorFinder } from '@/agents/minis/CompetitorFinder'

// Increase timeout for AI processing
export const maxDuration = 120

type FindCompetitorsRequest = {
  companyName: string
  companyDescription: string
  companyIndustry: string
  companyRegion?: string
}

/**
 * POST /api/v1/profile/competitors
 * Finds competitors using AI
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as FindCompetitorsRequest

    // Validate required fields
    if (!body.companyName || !body.companyIndustry) {
      return NextResponse.json(
        { message: 'Missing required fields: companyName, companyIndustry' },
        { status: 400 }
      )
    }

    console.warn(
      '[Profile Competitors] Finding competitors for:',
      body.companyName
    )

    // Run competitorFinder agent
    const analysis = await competitorFinder({
      brandName: body.companyName,
      description: body.companyDescription || '',
      industry: body.companyIndustry,
      region: body.companyRegion || '',
    })

    console.warn(
      '[Profile Competitors] Found competitors for:',
      body.companyName
    )

    // Return analysis or empty response
    const response: CompetitorAnalysisData = analysis || {
      competitors: [],
      marketOverview: 'Unable to analyze competitors at this time.',
      marketConcentration: 'unknown',
      competitionType: 'unknown',
      opportunities: '',
      threats: '',
      positioning: '',
      competitorResponses: '',
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[Profile Competitors] Error:', error)
    return NextResponse.json(
      { message: 'Failed to find competitors' },
      { status: 500 }
    )
  }
}
