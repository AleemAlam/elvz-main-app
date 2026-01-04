import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { elvz } from '@/lib/elvz-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SoshieClient } from './components/SoshieClient'

type ElfPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: ElfPageProps): Promise<Metadata> {
  const { slug } = await params
  const elf = elvz.find((e) => e.slug === slug)

  if (!elf) {
    return { title: 'Elf Not Found' }
  }

  return {
    title: elf.name,
    description: `${elf.role} - ${elf.description}`,
  }
}

export function generateStaticParams() {
  return elvz.map((elf) => ({
    slug: elf.slug,
  }))
}

/**
 * Individual Elf page using shadcn/ui components
 */
export default async function ElfPage({ params }: ElfPageProps) {
  const { slug } = await params
  const elf = elvz.find((e) => e.slug === slug)

  if (!elf) {
    notFound()
  }

  // Check if this is the Soshie (Social Media Manager) page
  const isSoshie = slug === 'soshie'

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <Button asChild variant="ghost" size="sm">
        <Link href="/home">
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Home
        </Link>
      </Button>

      {/* Elf Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar className="h-48 w-48 rounded-2xl">
          <AvatarImage
            src={elf.image}
            alt={elf.name}
            className="object-cover object-top"
          />
          <AvatarFallback className="rounded-2xl bg-zinc-800 text-4xl">
            {elf.name[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white">{elf.name}</h1>
              <p className="mt-1 text-lg font-medium text-blue-400">
                {elf.role}
              </p>
            </div>
            {/* Settings button for Soshie (Social Media Manager) */}
            {isSoshie && <SoshieClient />}
          </div>

          <p className="text-zinc-400">{elf.description}</p>

          <Button size="lg">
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
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            Start Chat with {elf.name}
          </Button>
        </div>
      </div>

      {/* Placeholder Content */}
      <Card className="border-zinc-800 bg-zinc-900">
        <CardContent className="pt-6">
          <p className="text-zinc-500">
            {elf.name}&apos;s workspace is coming soon...
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
