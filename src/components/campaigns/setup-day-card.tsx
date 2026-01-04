'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// ============================================================================
// Types
// ============================================================================

type DayPlan = {
  day_index: number
  day_name: string
  date_label?: string // e.g., "Tue, Dec 23"
  enabled?: boolean // Whether to post on this day
  content_types: string[]
  post_category: string
  best_time: string
}

type SetupDayCardProps = {
  day: DayPlan
  onUpdate: (day: DayPlan) => void
}

// ============================================================================
// Constants
// ============================================================================

const CONTENT_TYPES = ['Photo', 'Story', 'Reel', 'Carousel']

const POST_CATEGORIES = [
  {
    id: 'problem-solver',
    name: 'The Problem Solver',
    description: 'Educational / Value',
    icon: '💡',
  },
  {
    id: 'social-proof',
    name: 'The Social Proof',
    description: 'Trust / Testimonials',
    icon: '⭐',
  },
  {
    id: 'contrarian',
    name: 'The Contrarian',
    description: 'Thought Leadership / Debate',
    icon: '🎯',
  },
  {
    id: 'behind-scenes',
    name: 'Behind the Scenes',
    description: 'Human Connection / Story',
    icon: '🎬',
  },
  {
    id: 'interactive',
    name: 'The Interactive',
    description: 'Engagement / Polls',
    icon: '🗳️',
  },
  {
    id: 'trend-jacker',
    name: 'The Trend Jacker',
    description: 'Relevance / News',
    icon: '📰',
  },
  {
    id: 'curator',
    name: 'The Curator',
    description: 'Resource Lists / Top Tools',
    icon: '📚',
  },
  {
    id: 'soft-sell',
    name: 'The Soft Sell',
    description: 'Feature Highlight / Benefits',
    icon: '✨',
  },
  {
    id: 'hard-sell',
    name: 'The Hard Sell',
    description: 'Direct Conversion / Offers',
    icon: '🛒',
  },
  {
    id: 'meme',
    name: 'The Meme',
    description: 'Humor / Relatability',
    icon: '😂',
  },
]

const TIME_OPTIONS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
]

// ============================================================================
// Component
// ============================================================================

/**
 * SetupDayCard - Configure content types, category, and posting time for a single day
 */
export function SetupDayCard({ day, onUpdate }: SetupDayCardProps) {
  const toggleContentType = (type: string) => {
    const newTypes = day.content_types.includes(type)
      ? day.content_types.filter((t) => t !== type)
      : [...day.content_types, type]

    // Ensure at least one type is selected
    if (newTypes.length > 0) {
      onUpdate({ ...day, content_types: newTypes })
    }
  }

  const selectedCategory = POST_CATEGORIES.find(
    (c) => c.id === day.post_category
  )

  return (
    <Card
      className={`border-zinc-800 ${day.enabled !== false ? 'bg-zinc-900/50' : 'bg-zinc-900/20 opacity-60'}`}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            {/* Enable/Disable Checkbox */}
            <input
              type="checkbox"
              checked={day.enabled !== false}
              onChange={(e) => onUpdate({ ...day, enabled: e.target.checked })}
              className="h-4 w-4 rounded border-zinc-600 bg-zinc-800 accent-blue-600"
            />
            <span
              className={
                day.enabled !== false
                  ? ''
                  : 'line-through text-muted-foreground'
              }
            >
              {day.date_label || day.day_name}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            Day {day.day_index + 1}
          </span>
        </CardTitle>
      </CardHeader>

      {day.enabled !== false && (
        <CardContent className="space-y-4">
          {/* Content Type Toggles */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Content Type</p>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TYPES.map((type) => {
                const isSelected = day.content_types.includes(type)
                return (
                  <Button
                    key={type}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleContentType(type)}
                    className={
                      isSelected ? 'bg-blue-600 hover:bg-blue-700' : ''
                    }
                  >
                    {type === 'Photo' && '📷'}
                    {type === 'Story' && '📱'}
                    {type === 'Reel' && '🎬'}
                    {type === 'Carousel' && '🔄'}
                    <span className="ml-1">{type}</span>
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Post Category Dropdown */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Post Category</p>
            <select
              value={day.post_category}
              onChange={(e) =>
                onUpdate({ ...day, post_category: e.target.value })
              }
              className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
            >
              {POST_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name} - {cat.description}
                </option>
              ))}
            </select>
            {selectedCategory && (
              <p className="text-xs text-muted-foreground mt-1 italic">
                {selectedCategory.description}
              </p>
            )}
          </div>

          {/* Time Picker */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">
              Best Time to Post
            </p>
            <select
              value={day.best_time}
              onChange={(e) => onUpdate({ ...day, best_time: e.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
            >
              {TIME_OPTIONS.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export { POST_CATEGORIES }
