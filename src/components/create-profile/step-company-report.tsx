'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type StepCompanyReportProps = {
  reportContent: string
  onReportChange: (_content: string) => void
  onNext: () => void
  onBack: () => void
}

/**
 * Step 2: Company Report
 * Displays and allows editing of AI-generated report
 */
export function StepCompanyReport({
  reportContent,
  onReportChange,
  onNext,
  onBack,
}: StepCompanyReportProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Report</CardTitle>
        <CardDescription>
          Review and edit the AI-generated report about your company
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="reportContent" className="text-sm font-medium">
            Report Content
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
