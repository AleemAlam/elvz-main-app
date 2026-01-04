'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// ============================================================================
// Types
// ============================================================================

type GeneratedDay = {
  day_index: number
  day_name: string
  date_label?: string
  enabled?: boolean
  content_types: string[]
  post_category: string
  caption: string
  image_prompt: string
  best_time: string
}

type ReviewDayCardProps = {
  day: GeneratedDay
  onUpdate: (day: GeneratedDay) => void
}

// ============================================================================
// Component
// ============================================================================

/**
 * ReviewDayCard - Review and edit AI-generated caption and image prompt
 */
export function ReviewDayCard({ day, onUpdate }: ReviewDayCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [caption, setCaption] = useState(day.caption)
  const [imagePrompt, setImagePrompt] = useState(day.image_prompt)

  const handleSave = () => {
    onUpdate({ ...day, caption, image_prompt: imagePrompt })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setCaption(day.caption)
    setImagePrompt(day.image_prompt)
    setIsEditing(false)
  }

  const getContentTypeIcon = (types: string[]) => {
    if (types.includes('Reel')) return '🎬'
    if (types.includes('Story')) return '📱'
    if (types.includes('Carousel')) return '🔄'
    return '📷'
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <span className="text-xl">
              {getContentTypeIcon(day.content_types)}
            </span>
            <span>{day.day_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {day.best_time} • {day.content_types.join(', ')}
            </span>
            {!isEditing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                ✏️ Edit
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Caption */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Caption</p>
          {isEditing ? (
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm min-h-[100px]"
              placeholder="Enter caption..."
            />
          ) : (
            <p className="text-sm bg-zinc-800/50 rounded-lg p-3 whitespace-pre-wrap">
              {day.caption || (
                <span className="text-muted-foreground italic">
                  No caption generated
                </span>
              )}
            </p>
          )}
        </div>

        {/* Image Prompt */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Image Prompt</p>
          {isEditing ? (
            <textarea
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm min-h-[80px]"
              placeholder="Enter image prompt..."
            />
          ) : (
            <p className="text-sm bg-zinc-800/50 rounded-lg p-3 whitespace-pre-wrap text-muted-foreground italic">
              {day.image_prompt || 'No image prompt generated'}
            </p>
          )}
        </div>

        {/* Edit Actions */}
        {isEditing && (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
