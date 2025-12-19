'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeToggle } from '@/components/common/theme-toggle'

/**
 * Navbar with ELVZ logo, theme toggle, and logout
 * Uses shadcn/ui Button and ThemeToggle
 */
export function Navbar() {
  const { signOut, loading } = useAuth()

  return (
    <TooltipProvider>
      <header className="flex h-14 items-center justify-between border-b border-border bg-background px-6">
        {/* Logo */}
        <Link href="/home" className="flex items-center gap-2">
          <span className="text-xl font-bold text-foreground">
            ELVZ<span className="text-blue-500">.</span>
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Logout */}
          <Button variant="ghost" onClick={signOut} disabled={loading}>
            Logout
          </Button>
        </div>
      </header>
    </TooltipProvider>
  )
}
