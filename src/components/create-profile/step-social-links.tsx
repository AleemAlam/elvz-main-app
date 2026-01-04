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
  {
    id: 'instagram',
    name: 'Instagram',
    icon: '📸',
    color: 'bg-gradient-to-r from-purple-500 to-pink-500',
  },
  { id: 'facebook', name: 'Facebook', icon: '👤', color: 'bg-blue-600' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { id: 'youtube', name: 'YouTube', icon: '▶️', color: 'bg-red-600' },
  { id: 'x', name: 'X (Twitter)', icon: '𝕏', color: 'bg-black' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵', color: 'bg-black' },
  { id: 'pinterest', name: 'Pinterest', icon: '📌', color: 'bg-red-500' },
  { id: 'threads', name: 'Threads', icon: '🧵', color: 'bg-black' },
] as const

type StepSocialLinksProps = {
  socialLinks: SocialLink[]
  onSocialLinksChange: (_links: SocialLink[]) => void
  onNext: () => void
  onBack: () => void
}

/**
 * Step 3: Social Links
 * Manage social media profiles with icons and visual indicators
 */
export function StepSocialLinks({
  socialLinks,
  onSocialLinksChange,
  onNext,
  onBack,
}: StepSocialLinksProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newPlatform, setNewPlatform] = useState<string>('')
  const [newUrl, setNewUrl] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editUrl, setEditUrl] = useState('')

  const getPlatformInfo = (platformId: string) => {
    return (
      PLATFORMS.find((p) => p.id === platformId) || {
        id: platformId,
        name: platformId,
        icon: '🔗',
        color: 'bg-gray-500',
      }
    )
  }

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
    setShowAddForm(false)
  }

  const removeLink = (id: string) => {
    onSocialLinksChange(socialLinks.filter((link) => link.id !== id))
  }

  const startEditing = (link: SocialLink) => {
    setEditingId(link.id)
    setEditUrl(link.url)
  }

  const saveEdit = (id: string) => {
    onSocialLinksChange(
      socialLinks.map((link) =>
        link.id === id ? { ...link, url: editUrl } : link
      )
    )
    setEditingId(null)
    setEditUrl('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditUrl('')
  }

  // All platforms are always available (multiple links per platform allowed)
  const allPlatforms = PLATFORMS

  return (
    <Card>
      <CardHeader>
        <CardTitle>Social Media Links</CardTitle>
        <CardDescription>
          Manage your company&apos;s social media profiles discovered by AI
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary stats */}
        <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
          <div className="text-3xl font-bold text-primary">
            {socialLinks.length}
          </div>
          <div>
            <div className="font-medium">Social Profiles</div>
            <div className="text-sm text-muted-foreground">
              Add multiple links per platform
            </div>
          </div>
        </div>

        {/* Social links grid */}
        {socialLinks.length > 0 && (
          <div className="grid gap-3">
            {socialLinks.map((link) => {
              const platform = getPlatformInfo(link.platform)
              const isEditing = editingId === link.id

              return (
                <div
                  key={link.id}
                  className="rounded-lg border border-border overflow-hidden"
                >
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Platform icon */}
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${platform.color}`}
                      >
                        <span className="text-lg">{platform.icon}</span>
                      </div>

                      {/* Platform info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{platform.name}</div>
                        {isEditing ? (
                          <input
                            type="url"
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                            className="w-full mt-1 rounded border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            autoFocus
                          />
                        ) : (
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-500 hover:underline truncate block"
                          >
                            {link.url}
                          </a>
                        )}
                        {link.username && (
                          <div className="text-xs text-muted-foreground">
                            @{link.username}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-2">
                      {isEditing ? (
                        <>
                          <Button size="sm" onClick={() => saveEdit(link.id)}>
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEditing(link)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeLink(link.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            Remove
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {socialLinks.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <div className="text-4xl mb-3">🔗</div>
            <h4 className="font-medium mb-1">No social links found</h4>
            <p className="text-sm text-muted-foreground">
              Add your social media profiles manually below
            </p>
          </div>
        )}

        {/* Add new link form */}
        {showAddForm ? (
          <div className="rounded-lg border border-border p-4 space-y-3">
            <h4 className="font-medium">Add Social Link</h4>
            <div className="flex gap-2">
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="w-40 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select platform</option>
                {allPlatforms.map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.icon} {platform.name}
                  </option>
                ))}
              </select>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://instagram.com/yourprofile"
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button onClick={addLink} disabled={!newPlatform || !newUrl}>
                Add Link
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => setShowAddForm(true)}
            className="w-full"
          >
            + Add Social Link
          </Button>
        )}

        {/* Navigation */}
        <div className="flex gap-3 pt-4 border-t border-border">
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
