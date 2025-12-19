'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { SocialLink } from '@/types'

const PLATFORMS = [
  'instagram',
  'facebook',
  'linkedin',
  'youtube',
  'x',
  'tiktok',
  'pinterest',
  'threads',
] as const

type StepSocialLinksProps = {
  socialLinks: SocialLink[]
  onSocialLinksChange: (_links: SocialLink[]) => void
  onNext: () => void
  onBack: () => void
}

/**
 * Step 3: Social Links
 * Manage social media profiles
 */
export function StepSocialLinks({
  socialLinks,
  onSocialLinksChange,
  onNext,
  onBack,
}: StepSocialLinksProps) {
  const [newPlatform, setNewPlatform] = useState<string>('')
  const [newUrl, setNewUrl] = useState('')

  const addLink = () => {
    if (!newPlatform || !newUrl) return

    const newLink: SocialLink = {
      id: `social_${Date.now()}`,
      platform: newPlatform,
      url: newUrl,
    }

    onSocialLinksChange([...socialLinks, newLink])
    setNewPlatform('')
    setNewUrl('')
  }

  const removeLink = (id: string) => {
    onSocialLinksChange(socialLinks.filter((link) => link.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Social Media Links</CardTitle>
        <CardDescription>
          Add your company&apos;s social media profiles
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing links */}
        {socialLinks.length > 0 && (
          <div className="space-y-2">
            {socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/50 p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded bg-primary/10 px-2 py-1 text-xs font-medium capitalize text-primary">
                    {link.platform}
                  </span>
                  <span className="text-sm text-muted-foreground truncate max-w-[300px]">
                    {link.url}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeLink(link.id)}
                  className="text-destructive hover:text-destructive"
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Add new link */}
        <div className="rounded-lg border border-dashed border-border p-4">
          <h4 className="mb-3 text-sm font-medium">Add Social Link</h4>
          <div className="flex gap-2">
            <select
              value={newPlatform}
              onChange={(e) => setNewPlatform(e.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select platform</option>
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform} className="capitalize">
                  {platform}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button onClick={addLink} disabled={!newPlatform || !newUrl}>
              Add
            </Button>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={onNext} className="flex-1">
            Next Step
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
