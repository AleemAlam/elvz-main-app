import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCompanyById, getCompanyByUserId } from '@/services/company-service'
import { getCompetitorsByCompanyId } from '@/services/competitor-service'
import { getCompetitiveAnalysisByCompanyId } from '@/services/competitive-analysis-service'
import { getDocumentsByCompanyId } from '@/services/document-service'
import {
  getInstagramProfileByCompanyId,
  getInstagramPostsByProfileId,
} from '@/services/instagram-service'

/**
 * GET /api/v1/company
 * Get current user's company with all related data
 */
export async function GET(request: NextRequest) {
  try {
    // Get company ID from query params or user's company
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('id')

    let company

    if (companyId) {
      // Get specific company by ID
      company = await getCompanyById(companyId)
    } else {
      // Get user's company from cookie
      const cookieStore = await cookies()
      const userCookie = cookieStore.get('user')
      if (!userCookie) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
      }
      const userData = JSON.parse(userCookie.value)
      company = await getCompanyByUserId(userData.uid)
    }

    if (!company) {
      return NextResponse.json(
        { message: 'Company not found' },
        { status: 404 }
      )
    }

    // Fetch all related data in parallel
    const [competitors, competitiveAnalysis, documents, instagramProfile] =
      await Promise.all([
        getCompetitorsByCompanyId(company.id),
        getCompetitiveAnalysisByCompanyId(company.id),
        getDocumentsByCompanyId(company.id),
        getInstagramProfileByCompanyId(company.id),
      ])

    // Get Instagram posts if profile exists
    let instagramPosts: unknown[] = []
    if (instagramProfile) {
      instagramPosts = await getInstagramPostsByProfileId(instagramProfile.id)
    }

    return NextResponse.json({
      company,
      competitors,
      competitiveAnalysis,
      documents,
      instagramProfile,
      instagramPosts,
    })
  } catch (error) {
    console.error('[Company API] Error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch company data' },
      { status: 500 }
    )
  }
}
