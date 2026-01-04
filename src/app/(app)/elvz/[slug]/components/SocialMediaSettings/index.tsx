'use client'

import { useState } from 'react'
import { Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AccountsTab } from './AccountsTab'

/**
 * Social Media Settings sidebar component
 * Opens a right-side sheet with tabbed settings
 */
export function SocialMediaSettings() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Settings</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-full border-zinc-800 bg-zinc-950 sm:max-w-md"
      >
        <SheetHeader className="border-b border-zinc-800 pb-4">
          <SheetTitle className="text-white">Social Media Settings</SheetTitle>
        </SheetHeader>

        <div className="mt-6">
          <Tabs defaultValue="accounts" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-zinc-900">
              <TabsTrigger
                value="accounts"
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                Accounts
              </TabsTrigger>
              <TabsTrigger
                value="preferences"
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
              >
                Preferences
              </TabsTrigger>
            </TabsList>

            <TabsContent value="accounts" className="mt-6">
              <AccountsTab />
            </TabsContent>

            <TabsContent value="preferences" className="mt-6">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
                <p className="text-center text-sm text-zinc-500">
                  Preferences coming soon...
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  )
}
