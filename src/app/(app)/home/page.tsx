import type { Metadata } from 'next'
import Link from 'next/link'
import { getServerUser } from '@/lib/server-auth'
import { ElfCard } from '@/components/common/elf-card'
import { elvz } from '@/lib/elvz-data'
import { Button } from '@/components/ui/button'
import { getCompanyByUserId } from '@/services/company-service'

export const metadata: Metadata = {
  title: 'Home',
  description: 'Select an Elf to start your automation journey',
}

/**
 * Home page - Server Component
 * Shows Treasury button if user has company, otherwise Create Company
 */
export default async function HomePage() {
  const user = await getServerUser()
  const displayName = user?.displayName || 'there'

  // Check if user has a company
  const company = user ? await getCompanyByUserId(user.uid) : null

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Welcome back, {displayName}
          </h1>
          <p className="mt-2 text-zinc-400">
            {company
              ? 'Manage your company and automation workflows.'
              : 'Get started by creating your company profile.'}
          </p>
        </div>

        {/* Action Button - Conditional based on company */}
        {company ? (
          <Button asChild size="lg">
            <Link href={`/treasury/${company.id}`}>
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Treasury
            </Link>
          </Button>
        ) : (
          <Button asChild size="lg" variant="default">
            <Link href="/create-profile">
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Company
            </Link>
          </Button>
        )}
      </div>

      {/* Elvz Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {elvz.map((elf) => (
          <ElfCard key={elf.slug} elf={elf} />
        ))}
      </div>
    </div>
  )
}
