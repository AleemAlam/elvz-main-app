import Image from 'next/image'
import Link from 'next/link'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export type Elf = {
  slug: string
  name: string
  role: string
  description: string
  image: string
}

type ElfCardProps = {
  elf: Elf
}

/**
 * Elf card component using shadcn/ui Card
 */
export function ElfCard({ elf }: ElfCardProps) {
  return (
    <Card className="group overflow-hidden border-zinc-800 bg-zinc-900 transition-all duration-300 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-zinc-800 to-zinc-900">
        <Image
          src={elf.image}
          alt={elf.name}
          fill
          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="text-xl text-white">{elf.name}</CardTitle>
        <CardDescription className="font-medium text-blue-400">
          {elf.role}
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-sm leading-relaxed text-zinc-400">
          {elf.description}
        </p>
      </CardContent>

      <CardFooter>
        <Button asChild className="w-full" variant="secondary">
          <Link href={`/elvz/${elf.slug}`}>
            View {elf.name}
            <svg
              className="ml-2 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
