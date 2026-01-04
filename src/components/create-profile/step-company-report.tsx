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
import type { TBrandData } from '@/types'

type DataPoint = {
  value: string | null
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null
  verified: boolean
}

type StepCompanyReportProps = {
  brandData: TBrandData | null
  onBrandDataChange: (_brandData: TBrandData) => void
  reportContent: string
  onReportChange: (_content: string) => void
  onNext: () => void
  onBack: () => void
}

/**
 * Step 2: Company Report
 * Displays and allows editing of AI-generated brand data
 */
export function StepCompanyReport({
  brandData,
  onBrandDataChange,
  reportContent,
  onReportChange,
  onNext,
  onBack,
}: StepCompanyReportProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(
    'overview'
  )
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted')
  const [editingField, setEditingField] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  const getConfidenceBadge = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            ✓ High
          </span>
        )
      case 'medium':
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            ~ Medium
          </span>
        )
      case 'low':
        return (
          <span className="inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
            ? Low
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            ✗ Not Found
          </span>
        )
    }
  }

  const handleFieldEdit = (
    sectionKey: string,
    fieldKey: string,
    newValue: string
  ) => {
    if (!brandData) return

    const updatedBrandData = { ...brandData }
    const section = updatedBrandData[sectionKey as keyof TBrandData]
    if (section && typeof section === 'object') {
      const field = section[fieldKey as keyof typeof section]
      if (field && typeof field === 'object' && 'value' in field) {
        ;(section[fieldKey as keyof typeof section] as DataPoint) = {
          ...(field as DataPoint),
          value: newValue || null,
          confidence: newValue ? 'high' : 'not_found',
          verified: true,
        }
      }
    }
    onBrandDataChange(updatedBrandData)
    setEditingField(null)
  }

  const renderDataPoint = (
    sectionKey: string,
    fieldKey: string,
    label: string,
    data: DataPoint
  ) => {
    const fieldId = `${sectionKey}.${fieldKey}`
    const isEditing = editingField === fieldId
    const isEmpty = !data || data.confidence === 'not_found' || !data.value

    if (isEditing) {
      return (
        <div className="py-3 border-b border-border/50 last:border-b-0">
          <label className="text-sm font-medium mb-2 block">{label}</label>
          <textarea
            autoFocus
            defaultValue={data?.value || ''}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[60px]"
            onBlur={(e) =>
              handleFieldEdit(sectionKey, fieldKey, e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === 'Escape') setEditingField(null)
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleFieldEdit(sectionKey, fieldKey, e.currentTarget.value)
              }
            }}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Press Enter to save, Escape to cancel
          </p>
        </div>
      )
    }

    return (
      <div
        className="py-3 border-b border-border/50 last:border-b-0 group cursor-pointer hover:bg-muted/30 rounded px-2 -mx-2 transition-colors"
        onClick={() => setEditingField(fieldId)}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">{label}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
              Click to edit
            </span>
            {data?.verified && (
              <span className="text-xs text-green-600 dark:text-green-400">
                ✓ Verified
              </span>
            )}
            {getConfidenceBadge(data?.confidence || 'not_found')}
          </div>
        </div>
        {isEmpty ? (
          <p className="text-sm text-muted-foreground italic">
            Click to add data
          </p>
        ) : (
          <p className="text-sm">{data.value}</p>
        )}
        {data?.source && (
          <a
            href={data.source}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 text-xs text-blue-500 hover:underline truncate block"
            onClick={(e) => e.stopPropagation()}
          >
            Source: {data.source}
          </a>
        )}
      </div>
    )
  }

  const renderSection = (
    id: string,
    title: string,
    icon: string,
    sectionKey: string,
    data: Record<string, DataPoint> | undefined,
    fieldLabels: Record<string, string>
  ) => {
    const isExpanded = expandedSection === id
    const hasData =
      data &&
      Object.values(data).some((d) => d?.confidence !== 'not_found' && d?.value)
    const dataCount = data
      ? Object.values(data).filter(
          (d) => d?.confidence !== 'not_found' && d?.value
        ).length
      : 0
    const totalFields = Object.keys(fieldLabels).length

    return (
      <div className="rounded-lg border border-border overflow-hidden">
        <button
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">{icon}</span>
            <div>
              <h4 className="font-semibold">{title}</h4>
              <p className="text-xs text-muted-foreground">
                {hasData
                  ? `${dataCount}/${totalFields} fields populated`
                  : 'Click to add data'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasData && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {Math.round((dataCount / totalFields) * 100)}%
              </span>
            )}
            <svg
              className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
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
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 border-t border-border bg-muted/10">
            <div className="pt-2">
              {Object.entries(fieldLabels).map(([key, label]) => (
                <div key={key}>
                  {renderDataPoint(
                    sectionKey,
                    key,
                    label,
                    data?.[key as keyof typeof data] as DataPoint
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Company Report</CardTitle>
            <CardDescription>
              Review and edit the AI-generated report about your company
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'formatted' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('formatted')}
            >
              Formatted
            </Button>
            <Button
              variant={viewMode === 'raw' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('raw')}
            >
              Raw
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {viewMode === 'formatted' ? (
          brandData ? (
            <div className="space-y-3">
              {/* Edit hint */}
              <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-700 dark:text-blue-300">
                💡 Click on any field to edit it. Your changes will be saved
                automatically.
              </div>

              {/* Company Overview */}
              {renderSection(
                'overview',
                'Company Overview',
                '🏢',
                'companyOverview',
                brandData.companyOverview as unknown as Record<
                  string,
                  DataPoint
                >,
                {
                  companyName: 'Company Name',
                  industry: 'Industry',
                  founded: 'Founded',
                  location: 'Location',
                  mission: 'Mission',
                  targetAudience: 'Target Audience',
                  keyDifferentiators: 'Key Differentiators',
                }
              )}

              {/* Brand Document */}
              {renderSection(
                'brand',
                'Brand Identity',
                '🎨',
                'brandDocument',
                brandData.brandDocument as unknown as Record<string, DataPoint>,
                {
                  missionStatement: 'Mission Statement',
                  visionStatement: 'Vision Statement',
                  coreValues: 'Core Values',
                  brandPromise: 'Brand Promise',
                  brandPersonality: 'Brand Personality',
                  targetAudience: 'Target Audience',
                }
              )}

              {/* Services Document */}
              {renderSection(
                'services',
                'Products & Services',
                '📦',
                'servicesDocument',
                brandData.servicesDocument as unknown as Record<
                  string,
                  DataPoint
                >,
                {
                  coreServicesOverview: 'Core Services',
                  keyFeaturesAndBenefits: 'Features & Benefits',
                  pricingStructure: 'Pricing Structure',
                  servicePackages: 'Service Packages',
                  uniqueValuePropositions: 'Value Propositions',
                  implementationProcess: 'Implementation Process',
                }
              )}

              {/* Market Analysis */}
              {renderSection(
                'market',
                'Market Analysis',
                '📊',
                'marketAnalysis',
                brandData.marketAnalysis as unknown as Record<
                  string,
                  DataPoint
                >,
                {
                  marketSizeAndGrowth: 'Market Size & Growth',
                  industryTrends: 'Industry Trends',
                  targetMarketSegments: 'Target Segments',
                  marketOpportunities: 'Opportunities',
                  barriersToEntry: 'Barriers to Entry',
                  regulatoryEnvironment: 'Regulatory Environment',
                }
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-muted-foreground">
                No data collected yet. Go back to Step 1 to collect company
                data.
              </p>
            </div>
          )
        ) : (
          <div className="space-y-2">
            <label htmlFor="reportContent" className="text-sm font-medium">
              Raw Report Content
            </label>
            <textarea
              id="reportContent"
              value={reportContent}
              onChange={(e) => onReportChange(e.target.value)}
              rows={20}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono"
              placeholder="Your company report will appear here..."
            />
          </div>
        )}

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
