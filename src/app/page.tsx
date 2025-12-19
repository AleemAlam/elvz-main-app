import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'

/**
 * Root page - Server Component
 * Reads auth cookie on server and redirects accordingly
 * No client-side JavaScript needed for initial redirect
 */
export default async function RootPage() {
  const user = await getServerUser()

  if (user) {
    redirect('/home')
  } else {
    redirect('/login')
  }
}
