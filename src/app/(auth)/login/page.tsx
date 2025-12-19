import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'
import { LoginContent } from '@/app/(auth)/login/login-content'

/**
 * Login page - Server Component
 * Redirects to home if already authenticated (server-side check)
 */
export default async function LoginPage() {
  const user = await getServerUser()

  // Redirect to home if already authenticated (server-side)
  if (user) {
    redirect('/home')
  }

  return <LoginContent />
}
