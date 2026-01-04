import type { Metadata } from 'next'
import { redirect, notFound } from 'next/navigation'
import dayjs from 'dayjs'
import { getServerUser } from '@/lib/server-auth'
import { getCompanyById } from '@/services/company-service'
import { getCompetitorsByCompanyId } from '@/services/competitor-service'
import { getCompetitiveAnalysisByCompanyId } from '@/services/competitive-analysis-service'
import { getDocumentsByCompanyId } from '@/services/document-service'
import {
  getInstagramProfileByCompanyId,
  getInstagramPostsByProfileId,
} from '@/services/instagram-service'
import { TreasuryDashboard } from '@/components/treasury/treasury-dashboard'

type TreasuryPageProps = {
  params: Promise<{ companyId: string }>
}

/**
 * Serialize Firestore Timestamps to ISO strings for Client Components
 */
function serializeTimestamps<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj
  if (Array.isArray(obj)) {
    return obj.map(serializeTimestamps) as T
  }
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj)) {
      // Check if it's a Firestore Timestamp (has _seconds and _nanoseconds or toDate method)
      if (value && typeof value === 'object') {
        const v = value as Record<string, unknown>
        if ('_seconds' in v && '_nanoseconds' in v) {
          // Convert Firestore Timestamp to ISO string using dayjs
          result[key] = dayjs.unix(v._seconds as number).toISOString()
        } else if (
          typeof (v as { toDate?: () => Date }).toDate === 'function'
        ) {
          result[key] = dayjs(
            (v as { toDate: () => Date }).toDate()
          ).toISOString()
        } else {
          result[key] = serializeTimestamps(value)
        }
      } else {
        result[key] = value
      }
    }
    return result as T
  }
  return obj
}

export async function generateMetadata({
  params,
}: TreasuryPageProps): Promise<Metadata> {
  const { companyId } = await params
  const company = await getCompanyById(companyId)
  return {
    title: company ? `${company.brand} - Treasury` : 'Treasury',
    description: 'Manage your company profile and data',
  }
}

/**
 * Treasury Page - Company Dashboard
 * Shows all company data with editing capabilities
 */
export default async function TreasuryPage({ params }: TreasuryPageProps) {
  const user = await getServerUser()
  if (!user) {
    redirect('/login')
  }

  const { companyId } = await params
  const company = await getCompanyById(companyId)

  if (!company) {
    notFound()
  }

  // Verify user owns this company
  if (company.user_id !== user.uid) {
    redirect('/home')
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
  let instagramPosts: Awaited<ReturnType<typeof getInstagramPostsByProfileId>> =
    []
  if (instagramProfile) {
    instagramPosts = await getInstagramPostsByProfileId(instagramProfile.id)
  }

  // Serialize all data to remove Firestore Timestamps (convert to ISO strings)

  const serialized = {
    company: serializeTimestamps(company),
    competitors: serializeTimestamps(competitors),
    competitiveAnalysis: serializeTimestamps(competitiveAnalysis),
    documents: serializeTimestamps(documents),
    instagramProfile: serializeTimestamps(instagramProfile),
    instagramPosts: serializeTimestamps(instagramPosts),
  } as any // eslint-disable-line @typescript-eslint/no-explicit-any

  return (
    <TreasuryDashboard
      company={serialized.company}
      competitors={serialized.competitors}
      competitiveAnalysis={serialized.competitiveAnalysis}
      documents={serialized.documents}
      instagramProfile={serialized.instagramProfile}
      instagramPosts={serialized.instagramPosts}
    />
  )
}
