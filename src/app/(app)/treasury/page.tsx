import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'
import { getCompanyByUserId } from '@/services/company-service'

/**
 * Treasury index page - redirects to company-specific treasury
 * If user has no company, redirects to create-profile
 */
export default async function TreasuryPage() {
  const user = await getServerUser()

  if (!user) {
    redirect('/login')
  }

  const company = await getCompanyByUserId(user.uid)

  if (company) {
    redirect(`/treasury/${company.id}`)
  } else {
    redirect('/create-profile')
  }
}
