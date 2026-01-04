import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'
import { getCompanyByUserId } from '@/services/company-service'
import { getCampaignsByCompanyId } from '@/services/campaign-service'
import { getPostsByCampaignId } from '@/services/post-service'
import { CampaignClient } from '@/components/campaigns/campaign-client'

export const metadata = {
  title: 'Campaigns - Social Media',
  description: 'Create and manage your 7-day content campaigns',
}

/**
 * Campaigns Page - Social Media Campaign Management
 */
export default async function CampaignsPage() {
  const user = await getServerUser()
  if (!user) {
    redirect('/login')
  }

  const company = await getCompanyByUserId(user.uid)
  if (!company) {
    redirect('/create-profile')
  }

  // Fetch campaigns with post counts
  const campaigns = await getCampaignsByCompanyId(company.id)

  const campaignsWithCounts = await Promise.all(
    campaigns.map(async (campaign) => {
      const posts = await getPostsByCampaignId(campaign.id)
      const activePostsCount = posts.filter((p) => p.active).length

      // Serialize timestamps
      return {
        id: campaign.id,
        company_id: campaign.company_id,
        weekly_theme: campaign.weekly_theme,
        start_date: campaign.start_date?.toDate?.()?.toISOString() || null,
        status: campaign.status,
        total_posts: posts.length,
        active_posts: activePostsCount,
        created_at: campaign.created_at?.toDate?.()?.toISOString() || '',
      }
    })
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <CampaignClient
        companyId={company.id}
        initialCampaigns={campaignsWithCounts}
      />
    </div>
  )
}
