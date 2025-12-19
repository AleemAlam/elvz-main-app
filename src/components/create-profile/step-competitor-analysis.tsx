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
import type { Competitor, CompetitorAnalysisData } from '@/types'

type StepCompetitorAnalysisProps = {
  competitors: Competitor[]
  onCompetitorsChange: (_competitors: Competitor[]) => void
  competitorAnalysis: CompetitorAnalysisData | null
  onFindCompetitors: () => void
  isFinding: boolean
  onFinish: () => void
  onBack: () => void
  isFinishing: boolean
  finishError?: string
}

/**
 * Step 4: Competitor Analysis
 * Find and manage competitors
 */
export function StepCompetitorAnalysis({
  competitors,
  onCompetitorsChange,
  competitorAnalysis,
  onFindCompetitors,
  isFinding,
  onFinish,
  onBack,
  isFinishing,
  finishError,
}: StepCompetitorAnalysisProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCompetitor, setNewCompetitor] = useState({
    name: '',
    websiteUrl: '',
    description: '',
  })

  const addCompetitor = () => {
    if (!newCompetitor.name || !newCompetitor.websiteUrl) return

    const competitor: Competitor = {
      id: `competitor_${Date.now()}`,
      ...newCompetitor,
    }

    onCompetitorsChange([...competitors, competitor])
    setNewCompetitor({ name: '', websiteUrl: '', description: '' })
    setShowAddForm(false)
  }

  const removeCompetitor = (id: string) => {
    onCompetitorsChange(competitors.filter((c) => c.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Competitor Analysis</CardTitle>
        <CardDescription>Discover and analyze your competitors</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Find Competitors Button */}
        <Button
          onClick={onFindCompetitors}
          disabled={isFinding}
          variant="outline"
          className="w-full"
        >
          {isFinding ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Finding Competitors...
            </>
          ) : (
            <>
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Find Competitors Automatically
            </>
          )}
        </Button>

        {/* Market Overview */}
        {competitorAnalysis && (
          <div className="rounded-lg bg-muted/50 p-4">
            <h4 className="mb-2 text-sm font-medium">Market Overview</h4>
            <p className="text-sm text-muted-foreground">
              {competitorAnalysis.marketOverview}
            </p>
          </div>
        )}

        {/* Competitors List */}
        {competitors.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">
              Competitors ({competitors.length})
            </h4>
            {competitors.map((competitor) => (
              <div
                key={competitor.id}
                className="rounded-lg border border-border p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h5 className="font-medium">{competitor.name}</h5>
                    <a
                      href={competitor.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-500 hover:underline"
                    >
                      {competitor.websiteUrl}
                    </a>
                    {competitor.description && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {competitor.description}
                      </p>
                    )}
                    {competitor.threatLevel && (
                      <span
                        className={`mt-2 inline-block rounded px-2 py-0.5 text-xs font-medium ${
                          competitor.threatLevel === 'high'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : competitor.threatLevel === 'medium'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}
                      >
                        {competitor.threatLevel} threat
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCompetitor(competitor.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Competitor Form */}
        {showAddForm ? (
          <div className="rounded-lg border border-dashed border-border p-4 space-y-3">
            <input
              type="text"
              value={newCompetitor.name}
              onChange={(e) =>
                setNewCompetitor({ ...newCompetitor, name: e.target.value })
              }
              placeholder="Competitor name"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="url"
              value={newCompetitor.websiteUrl}
              onChange={(e) =>
                setNewCompetitor({
                  ...newCompetitor,
                  websiteUrl: e.target.value,
                })
              }
              placeholder="https://competitor.com"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <textarea
              value={newCompetitor.description}
              onChange={(e) =>
                setNewCompetitor({
                  ...newCompetitor,
                  description: e.target.value,
                })
              }
              placeholder="Description (optional)"
              rows={2}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button
                onClick={addCompetitor}
                disabled={!newCompetitor.name || !newCompetitor.websiteUrl}
              >
                Add Competitor
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => setShowAddForm(true)}
            className="w-full"
          >
            + Add Competitor Manually
          </Button>
        )}

        {/* Error Message */}
        {finishError && (
          <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {finishError}
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={onFinish} disabled={isFinishing} className="flex-1">
            {isFinishing ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Saving Profile...
              </>
            ) : (
              'Finish'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
