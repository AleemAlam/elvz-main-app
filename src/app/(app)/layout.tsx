import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/server-auth'
import { Sidebar } from '@/components/common/sidebar'
import { Navbar } from '@/components/common/navbar'
import { HydrateAtoms } from '@/components/providers/hydrate-atoms'

type AppLayoutProps = {
  children: React.ReactNode
}

/**
 * Authenticated app layout - Server Component
 * Uses theme-aware background colors
 */
export default async function AppLayout({ children }: AppLayoutProps) {
  const user = await getServerUser()

  // Redirect to login if not authenticated (server-side)
  if (!user) {
    redirect('/login')
  }

  return (
    <HydrateAtoms user={user}>
      <div className="flex h-screen bg-background">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Navbar */}
          <Navbar />

          {/* Page Content */}
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </HydrateAtoms>
  )
}
