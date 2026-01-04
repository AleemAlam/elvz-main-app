import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'
import { getCompanyByUserId } from '@/services/company-service'
import { SinglePostEditor } from '@/components/single-post/single-post-editor'

export const metadata = {
  title: 'Create Post - Social Media',
  description: 'Create a standalone post for your social media platforms',
}

/**
 * Single Post Editor Page
 */
export default async function PostPage() {
  const user = await getServerUser()
  if (!user) {
    redirect('/login')
  }

  const company = await getCompanyByUserId(user.uid)
  if (!company) {
    redirect('/create-profile')
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <SinglePostEditor companyId={company.id} />
    </div>
  )
}
