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
import type { CompanyDetails } from '@/types'

type StepCompanyDetailsProps = {
  onSubmit: (_details: CompanyDetails) => void
  isLoading: boolean
  initialData?: Partial<CompanyDetails>
}

/**
 * Step 1: Company Details Form
 */
export function StepCompanyDetails({
  onSubmit,
  isLoading,
  initialData,
}: StepCompanyDetailsProps) {
  const [companyName, setCompanyName] = useState(initialData?.companyName || '')
  const [companyWebsite, setCompanyWebsite] = useState(
    initialData?.companyWebsite || ''
  )
  const [companyIndustry, setCompanyIndustry] = useState(
    initialData?.companyIndustry || ''
  )
  const [companyRegion, setCompanyRegion] = useState(
    initialData?.companyRegion || ''
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      companyName,
      companyWebsite,
      companyIndustry,
      companyRegion: companyRegion || undefined,
    })
  }

  const isValid = companyName && companyWebsite && companyIndustry

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Details</CardTitle>
        <CardDescription>
          Enter your company information to get started
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="companyName" className="text-sm font-medium">
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              id="companyName"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Inc."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="companyWebsite" className="text-sm font-medium">
              Company Website <span className="text-red-500">*</span>
            </label>
            <input
              id="companyWebsite"
              type="url"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              placeholder="https://acme.com"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="companyIndustry" className="text-sm font-medium">
              Industry <span className="text-red-500">*</span>
            </label>
            <input
              id="companyIndustry"
              type="text"
              value={companyIndustry}
              onChange={(e) => setCompanyIndustry(e.target.value)}
              placeholder="Technology, Healthcare, etc."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="companyRegion" className="text-sm font-medium">
              Region (Optional)
            </label>
            <input
              id="companyRegion"
              type="text"
              value={companyRegion}
              onChange={(e) => setCompanyRegion(e.target.value)}
              placeholder="North America, Europe, etc."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <Button
            type="submit"
            disabled={!isValid || isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Collecting Data...
              </>
            ) : (
              'Continue'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
