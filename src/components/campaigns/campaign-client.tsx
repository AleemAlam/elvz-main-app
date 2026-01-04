'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { SetupDayCard, POST_CATEGORIES } from './setup-day-card'
import { ReviewDayCard } from './review-day-card'

// ============================================================================
// Types
// ============================================================================

type DayPlan = {
  day_index: number
  day_name: string
  date_label?: string // e.g., "Tue, Dec 23"
  enabled?: boolean
  content_types: string[]
  post_category: string
  best_time: string
}

type GeneratedDay = DayPlan & {
  caption: string
  image_prompt: string
}

type Campaign = {
  id: string
  company_id: string
  weekly_theme: string
  start_date: string | null
  status: 'draft' | 'scheduled' | 'running' | 'completed'
  total_posts?: number
  active_posts?: number
  created_at: string
}

type Post = {
  id: string
  campaign_id: string
  day_index: number
  caption: string
  image_prompt: string
  content_types: string[]
  post_category: string
  best_time: string
  active: boolean
  status: string
}

type CampaignClientProps = {
  companyId: string
  initialCampaigns?: Campaign[]
}

// ============================================================================
// Constants
// ============================================================================

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]
const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const DEFAULT_CATEGORIES = [
  'problem-solver',
  'social-proof',
  'behind-scenes',
  'interactive',
  'soft-sell',
  'meme',
  'trend-jacker',
]

// Format date for display: "Tue, Dec 23"
const formatDateLabel = (date: Date): string => {
  const dayName = SHORT_DAY_NAMES[date.getDay()]
  const month = MONTH_NAMES[date.getMonth()]
  const day = date.getDate()
  return `${dayName}, ${month} ${day}`
}

// Creates days based on start date
const createDaysFromStartDate = (startDateStr: string): DayPlan[] => {
  const startDate = new Date(startDateStr)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + index)

    const dayOfWeek = date.getDay() // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    return {
      day_index: index,
      day_name: DAY_NAMES[dayOfWeek],
      date_label: formatDateLabel(date),
      enabled: true,
      content_types: dayOfWeek === 5 || dayOfWeek === 0 ? ['Reel'] : ['Photo'], // Fri & Sun = Reel
      post_category: DEFAULT_CATEGORIES[index % DEFAULT_CATEGORIES.length],
      best_time: isWeekend ? '11:00' : '09:00',
    }
  })
}

// Get today's date in YYYY-MM-DD format
const getTodayStr = (): string => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

// ============================================================================
// API Functions
// ============================================================================

async function fetchCampaigns(companyId: string): Promise<Campaign[]> {
  const res = await fetch(
    `/api/social-media/campaign/list?companyId=${companyId}`
  )
  if (!res.ok) throw new Error('Failed to fetch campaigns')
  const data = await res.json()
  return data.campaigns
}

async function createCampaignPlan(payload: {
  companyId: string
  weeklyTheme?: string
  useAI: boolean
  autoConfig: boolean
  startDate: string
  days: DayPlan[]
}): Promise<{
  weeklyTheme: string
  days: GeneratedDay[]
  campaign: Campaign
  posts: Post[]
}> {
  const res = await fetch('/api/social-media/campaign/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to create campaign plan')
  return res.json()
}

async function activateCampaign(payload: {
  campaignId: string
  startDate: string
}): Promise<{ campaign: Campaign; posts: Post[] }> {
  const res = await fetch('/api/social-media/campaign/activate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to activate campaign')
  return res.json()
}

// ============================================================================
// Component
// ============================================================================

export function CampaignClient({
  companyId,
  initialCampaigns = [],
}: CampaignClientProps) {
  const queryClient = useQueryClient()

  // State
  const [setupOpen, setSetupOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [weeklyTheme, setWeeklyTheme] = useState('')
  const [startDate, setStartDate] = useState(getTodayStr())
  const [days, setDays] = useState<DayPlan[]>(
    createDaysFromStartDate(getTodayStr())
  )
  const [generatedDays, setGeneratedDays] = useState<GeneratedDay[]>([])
  const [currentCampaign, setCurrentCampaign] = useState<Campaign | null>(null)

  // Handler for start date change - updates days directly
  const handleStartDateChange = (newDate: string) => {
    setStartDate(newDate)
    setDays(createDaysFromStartDate(newDate))
  }

  // Queries
  const { data: campaigns = initialCampaigns } = useQuery({
    queryKey: ['campaigns', companyId],
    queryFn: () => fetchCampaigns(companyId),
    initialData: initialCampaigns,
  })

  // Mutations
  const planMutation = useMutation({
    mutationFn: createCampaignPlan,
    onSuccess: (data) => {
      setWeeklyTheme(data.weeklyTheme)
      setGeneratedDays(data.days)
      setCurrentCampaign(data.campaign)
      setSetupOpen(false)
      setReviewOpen(true)
    },
  })

  const activateMutation = useMutation({
    mutationFn: activateCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns', companyId] })
      setReviewOpen(false)
      resetState()
    },
  })

  // Helpers
  const resetState = () => {
    setWeeklyTheme('')
    setStartDate(getTodayStr())
    setDays(createDaysFromStartDate(getTodayStr()))
    setGeneratedDays([])
    setCurrentCampaign(null)
  }

  const handleOpenSetup = () => {
    resetState()
    setSetupOpen(true)
  }

  // Ask Soshie: Fully automatic - AI picks everything
  const handleAskSoshie = () => {
    planMutation.mutate({
      companyId,
      weeklyTheme: weeklyTheme || undefined,
      useAI: true,
      autoConfig: true,
      startDate,
      days: createDaysFromStartDate(startDate),
    })
  }

  // Save Manually: Use user's manual config, but AI generates content
  const handleSaveManual = () => {
    const enabledDays = days.filter((d) => d.enabled !== false)
    if (enabledDays.length === 0) {
      alert('Please enable at least one day')
      return
    }

    planMutation.mutate({
      companyId,
      weeklyTheme: weeklyTheme || 'Custom Campaign',
      useAI: true,
      autoConfig: false,
      startDate,
      days: enabledDays,
    })
  }

  const handleSaveCampaign = () => {
    if (!currentCampaign || !startDate) return
    activateMutation.mutate({
      campaignId: currentCampaign.id,
      startDate,
    })
  }

  const updateDay = (index: number, updated: DayPlan) => {
    setDays((prev) => prev.map((d, i) => (i === index ? updated : d)))
  }

  const updateGeneratedDay = (index: number, updated: GeneratedDay) => {
    setGeneratedDays((prev) => prev.map((d, i) => (i === index ? updated : d)))
  }

  const getStatusBadge = (status: Campaign['status']) => {
    const styles = {
      draft: 'bg-zinc-700 text-zinc-300',
      scheduled: 'bg-blue-600 text-white',
      running: 'bg-green-600 text-white',
      completed: 'bg-purple-600 text-white',
    }
    return (
      <span
        className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const getCategoryName = (categoryId: string) => {
    const cat = POST_CATEGORIES.find((c) => c.id === categoryId)
    return cat ? `${cat.icon} ${cat.name}` : categoryId
  }

  const enabledDaysCount = days.filter((d) => d.enabled !== false).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Campaigns</h1>
          <p className="text-muted-foreground">
            Create and manage your 7-day content campaigns
          </p>
        </div>
        <Button
          onClick={handleOpenSetup}
          className="bg-blue-600 hover:bg-blue-700"
        >
          + Create Campaign
        </Button>
      </div>

      {/* Campaign Grid */}
      {campaigns.length === 0 ? (
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No campaigns yet. Create your first campaign!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="border-zinc-800 bg-zinc-900/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">
                    {campaign.weekly_theme || 'Untitled'}
                  </CardTitle>
                  {getStatusBadge(campaign.status)}
                </div>
                <CardDescription>
                  {campaign.start_date
                    ? `Starts ${new Date(campaign.start_date).toLocaleDateString()}`
                    : 'Start date not set'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{campaign.total_posts || 7} posts</span>
                  <span>{campaign.active_posts || 0} active</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Setup Modal */}
      <Dialog open={setupOpen} onOpenChange={setSetupOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-zinc-900 border-zinc-700">
          <DialogHeader>
            <DialogTitle className="text-xl">Create Campaign</DialogTitle>
            <DialogDescription>
              Choose how to create your campaign
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Start Date Picker */}
            <div className="p-4 bg-zinc-800/50 rounded-lg">
              <label className="text-sm font-medium text-white">
                Campaign Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                min={getTodayStr()}
                className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Your 7-day campaign will run from {days[0]?.date_label} to{' '}
                {days[6]?.date_label}
              </p>
            </div>

            {/* Ask Soshie - Fully Auto */}
            <div className="p-4 bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg border border-purple-700/50">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-white">
                    ✨ Ask Soshie (Full Auto)
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Let AI automatically choose content types, categories,
                    timing, and generate all content
                  </p>
                </div>
                <Button
                  onClick={handleAskSoshie}
                  disabled={planMutation.isPending || !startDate}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {planMutation.isPending ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Generating...
                    </>
                  ) : (
                    'Generate Campaign'
                  )}
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-zinc-900 px-2 text-muted-foreground">
                  or configure manually
                </span>
              </div>
            </div>

            {/* Weekly Theme Input */}
            <div>
              <label className="text-sm font-medium text-white">
                Weekly Theme (optional)
              </label>
              <input
                type="text"
                value={weeklyTheme}
                onChange={(e) => setWeeklyTheme(e.target.value)}
                placeholder="e.g., 'New Year, New Goals' or leave empty for AI to suggest"
                className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
              />
            </div>

            {/* Day Cards */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-white">
                  Configure Each Day
                </p>
                <span className="text-xs text-muted-foreground">
                  {enabledDaysCount} days enabled
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {days.map((day, index) => (
                  <SetupDayCard
                    key={day.day_index}
                    day={day}
                    onUpdate={(updated) => updateDay(index, updated)}
                  />
                ))}
              </div>
            </div>

            {/* Save Manually Button */}
            <Button
              onClick={handleSaveManual}
              disabled={planMutation.isPending || enabledDaysCount === 0}
              className="w-full"
              variant="outline"
            >
              {planMutation.isPending ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating Content...
                </>
              ) : (
                `📝 Generate Content for ${enabledDaysCount} Days`
              )}
            </Button>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setSetupOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Modal */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-zinc-900 border-zinc-700">
          <DialogHeader>
            <DialogTitle className="text-xl">Review Your Campaign</DialogTitle>
            <DialogDescription>
              Review and edit the content for your campaign
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Weekly Theme Display */}
            <div className="rounded-lg bg-gradient-to-r from-purple-900/50 to-pink-900/50 p-4">
              <p className="text-xs text-muted-foreground mb-1">Weekly Theme</p>
              <p className="text-lg font-semibold text-white">{weeklyTheme}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {generatedDays[0]?.date_label} –{' '}
                {generatedDays[generatedDays.length - 1]?.date_label}
              </p>
            </div>

            {/* Generated Day Cards */}
            <div className="space-y-4">
              {generatedDays.map((day, index) => (
                <div key={day.day_index}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-white">
                      {day.date_label}
                    </span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">
                      {getCategoryName(day.post_category)}
                    </span>
                  </div>
                  <ReviewDayCard
                    day={day}
                    onUpdate={(updated) => updateGeneratedDay(index, updated)}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveCampaign}
              disabled={!startDate || activateMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {activateMutation.isPending ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Saving...
                </>
              ) : (
                '✅ Save Campaign'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
