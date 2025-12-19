import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'

type CreateProfileLayoutProps = {
  children: React.ReactNode
}

/**
 * Create Profile Layout - Access Control
 * - Must be authenticated (redirects to /login if not)
 * - Must NOT have existing company (redirects to /treasury if they do)
 */
export default async function CreateProfileLayout({
  children,
}: CreateProfileLayoutProps) {
  const user = await getServerUser()

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/login')
  }

  // TODO: Check if user already has a company
  // const hasCompany = await checkUserHasCompany(user.uid)
  // if (hasCompany) {
  //   redirect('/treasury')
  // }

  return <>{children}</>
}
