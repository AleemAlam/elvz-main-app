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
 * Find and manage competitors with detailed analysis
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
  const [expandedCompetitor, setExpandedCompetitor] = useState<string | null>(
    null
  )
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

  const toggleExpand = (id: string) => {
    setExpandedCompetitor(expandedCompetitor === id ? null : id)
  }

  const getThreatColor = (level?: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'low':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  const getPositionColor = (position?: string) => {
    switch (position) {
      case 'leader':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
      case 'challenger':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
      case 'niche':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
      case 'emerging':
        return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Competitor Analysis</CardTitle>
        <CardDescription>
          Discover and analyze your competitors using AI
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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
              Analyzing Market (this may take 30-60s)...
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

        {/* Market Analysis Section */}
        {competitorAnalysis && (
          <div className="space-y-4">
            {/* Market Overview */}
            <div className="rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 p-4">
              <h4 className="mb-2 font-semibold">📊 Market Overview</h4>
              <p className="text-sm text-muted-foreground">
                {competitorAnalysis.marketOverview}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {competitorAnalysis.marketSize &&
                  competitorAnalysis.marketSize !== 'unknown' && (
                    <span className="rounded-full bg-background px-3 py-1 text-xs">
                      📈 {competitorAnalysis.marketSize}
                    </span>
                  )}
                <span className="rounded-full bg-background px-3 py-1 text-xs capitalize">
                  🏢 {competitorAnalysis.marketConcentration}
                </span>
              </div>
            </div>

            {/* SWOT Analysis */}
            {competitorAnalysis.swotAnalysis && (
              <div className="rounded-lg border border-border p-4">
                <h4 className="mb-3 font-semibold">🎯 SWOT Analysis</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded bg-green-50 p-2 dark:bg-green-900/20">
                    <div className="text-xs font-medium text-green-700 dark:text-green-400">
                      Strengths
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {competitorAnalysis.swotAnalysis.strengths ||
                        'Not identified'}
                    </p>
                  </div>
                  <div className="rounded bg-red-50 p-2 dark:bg-red-900/20">
                    <div className="text-xs font-medium text-red-700 dark:text-red-400">
                      Weaknesses
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {competitorAnalysis.swotAnalysis.weaknesses ||
                        'Not identified'}
                    </p>
                  </div>
                  <div className="rounded bg-blue-50 p-2 dark:bg-blue-900/20">
                    <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                      Opportunities
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {competitorAnalysis.swotAnalysis.opportunities ||
                        'Not identified'}
                    </p>
                  </div>
                  <div className="rounded bg-orange-50 p-2 dark:bg-orange-900/20">
                    <div className="text-xs font-medium text-orange-700 dark:text-orange-400">
                      Threats
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {competitorAnalysis.swotAnalysis.threats ||
                        'Not identified'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Strategic Recommendations */}
            {competitorAnalysis.strategicRecommendations && (
              <div className="rounded-lg border border-border p-4">
                <h4 className="mb-2 font-semibold">
                  💡 Strategic Recommendations
                </h4>
                <p className="text-sm text-muted-foreground">
                  {competitorAnalysis.strategicRecommendations}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Competitors List */}
        {competitors.length > 0 && (
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 font-semibold">
              <span>🏆 Competitors</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs">
                {competitors.length}
              </span>
            </h4>
            {competitors.map((competitor) => (
              <div
                key={competitor.id}
                className="rounded-lg border border-border overflow-hidden transition-all"
              >
                {/* Header - Always Visible */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleExpand(competitor.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h5 className="font-medium">{competitor.name}</h5>
                      {competitor.marketPosition && (
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${getPositionColor(competitor.marketPosition)}`}
                        >
                          {competitor.marketPosition}
                        </span>
                      )}
                      {competitor.threatLevel && (
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-medium ${getThreatColor(competitor.threatLevel)}`}
                        >
                          {competitor.threatLevel} threat
                        </span>
                      )}
                    </div>
                    {competitor.websiteUrl &&
                      competitor.websiteUrl !== 'unknown' && (
                        <a
                          href={competitor.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-500 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {competitor.websiteUrl}
                        </a>
                      )}
                  </div>
                  <div className="flex items-center gap-2">
                    <svg
                      className={`h-5 w-5 transition-transform ${expandedCompetitor === competitor.id ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedCompetitor === competitor.id && (
                  <div className="border-t border-border p-4 space-y-4 bg-muted/20">
                    {/* Description */}
                    {competitor.description && (
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1">
                          Description
                        </div>
                        <p className="text-sm">{competitor.description}</p>
                      </div>
                    )}

                    {/* Products & Features */}
                    <div className="grid grid-cols-2 gap-4">
                      {competitor.coreProducts && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground mb-1">
                            Core Products
                          </div>
                          <p className="text-sm">{competitor.coreProducts}</p>
                        </div>
                      )}
                      {competitor.keyFeatures && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground mb-1">
                            Key Features
                          </div>
                          <p className="text-sm">{competitor.keyFeatures}</p>
                        </div>
                      )}
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-2 gap-4">
                      {competitor.strengths && (
                        <div>
                          <div className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">
                            ✓ Strengths
                          </div>
                          <p className="text-sm">{competitor.strengths}</p>
                        </div>
                      )}
                      {competitor.weaknesses && (
                        <div>
                          <div className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">
                            ✗ Weaknesses
                          </div>
                          <p className="text-sm">{competitor.weaknesses}</p>
                        </div>
                      )}
                    </div>

                    {/* Pricing & Target */}
                    <div className="grid grid-cols-2 gap-4">
                      {competitor.pricingStrategy && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground mb-1">
                            Pricing
                          </div>
                          <p className="text-sm capitalize">
                            {competitor.pricingStrategy}
                            {competitor.pricingDetails &&
                              competitor.pricingDetails !== 'unknown' && (
                                <span className="text-muted-foreground">
                                  {' '}
                                  • {competitor.pricingDetails}
                                </span>
                              )}
                          </p>
                        </div>
                      )}
                      {competitor.targetCustomer &&
                        competitor.targetCustomer !== 'unknown' && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-1">
                              Target Customer
                            </div>
                            <p className="text-sm">
                              {competitor.targetCustomer}
                            </p>
                          </div>
                        )}
                    </div>

                    {/* Threat Reasoning */}
                    {competitor.threatReasoning && (
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-1">
                          Threat Analysis
                        </div>
                        <p className="text-sm">{competitor.threatReasoning}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="pt-2 border-t border-border">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeCompetitor(competitor.id)
                        }}
                        className="text-destructive hover:text-destructive"
                      >
                        Remove Competitor
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* No Competitors Found */}
        {competitorAnalysis && competitors.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <p className="text-muted-foreground">
              No verified competitors found. Try adding competitors manually or
              refine your company description.
            </p>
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
        <div className="flex gap-3 pt-4 border-t border-border">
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
              'Finish & Save Profile'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
