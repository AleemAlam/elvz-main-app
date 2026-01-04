'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  StepCompanyDetails,
  StepCompanyReport,
  StepSocialLinks,
  StepCompetitorAnalysis,
} from '@/components/create-profile'
import {
  useCollectProfile,
  useFindCompetitors,
  useSaveProfile,
} from '@/lib/queries/profile'
import type {
  TBrandData,
  SocialLink,
  Competitor,
  CompetitorAnalysisData,
  TSocialLinks,
} from '@/types'

/**
 * Generate report content from brand data
 */
function generateReportContent(brandData: TBrandData): string {
  const sections = [
    '# Company Report\n',
    '## Company Overview',
    brandData.companyOverview.companyName.value &&
      `**Company Name:** ${brandData.companyOverview.companyName.value}`,
    brandData.companyOverview.industry.value &&
      `**Industry:** ${brandData.companyOverview.industry.value}`,
    brandData.companyOverview.founded.value &&
      `**Founded:** ${brandData.companyOverview.founded.value}`,
    brandData.companyOverview.location.value &&
      `**Location:** ${brandData.companyOverview.location.value}`,
    brandData.companyOverview.mission.value &&
      `**Mission:** ${brandData.companyOverview.mission.value}`,
    brandData.companyOverview.targetAudience.value &&
      `**Target Audience:** ${brandData.companyOverview.targetAudience.value}`,
    brandData.companyOverview.keyDifferentiators.value &&
      `**Key Differentiators:** ${brandData.companyOverview.keyDifferentiators.value}`,
    '',
    '## Brand Document',
    brandData.brandDocument.missionStatement.value &&
      `**Mission Statement:** ${brandData.brandDocument.missionStatement.value}`,
    brandData.brandDocument.visionStatement.value &&
      `**Vision Statement:** ${brandData.brandDocument.visionStatement.value}`,
    brandData.brandDocument.coreValues.value &&
      `**Core Values:** ${brandData.brandDocument.coreValues.value}`,
    brandData.brandDocument.brandPromise.value &&
      `**Brand Promise:** ${brandData.brandDocument.brandPromise.value}`,
    brandData.brandDocument.brandPersonality.value &&
      `**Brand Personality:** ${brandData.brandDocument.brandPersonality.value}`,
    '',
    '## Services',
    brandData.servicesDocument.coreServicesOverview.value &&
      `**Core Services:** ${brandData.servicesDocument.coreServicesOverview.value}`,
    brandData.servicesDocument.keyFeaturesAndBenefits.value &&
      `**Key Features:** ${brandData.servicesDocument.keyFeaturesAndBenefits.value}`,
    brandData.servicesDocument.pricingStructure.value &&
      `**Pricing:** ${brandData.servicesDocument.pricingStructure.value}`,
    brandData.servicesDocument.uniqueValuePropositions.value &&
      `**Value Propositions:** ${brandData.servicesDocument.uniqueValuePropositions.value}`,
    '',
    '## Market Analysis',
    brandData.marketAnalysis.marketSizeAndGrowth.value &&
      `**Market Size:** ${brandData.marketAnalysis.marketSizeAndGrowth.value}`,
    brandData.marketAnalysis.industryTrends.value &&
      `**Industry Trends:** ${brandData.marketAnalysis.industryTrends.value}`,
    brandData.marketAnalysis.marketOpportunities.value &&
      `**Opportunities:** ${brandData.marketAnalysis.marketOpportunities.value}`,
  ]

  return sections.filter(Boolean).join('\n')
}

/**
 * Convert TSocialLinks to SocialLink array for UI
 */
function convertSocialLinks(socialLinks: TSocialLinks): SocialLink[] {
  const platforms = [
    'instagram',
    'facebook',
    'linkedin',
    'youtube',
    'x',
    'tiktok',
    'pinterest',
    'threads',
  ] as const
  const result: SocialLink[] = []

  for (const platform of platforms) {
    const link = socialLinks[platform]
    if (link.url && link.confidence !== 'not_found') {
      result.push({
        id: `social_${platform}`,
        platform,
        url: link.url,
        username: link.username || undefined,
      })
    }
  }

  return result
}

/**
 * Create Profile Page
 * Multi-step wizard for creating company profile
 */
export default function CreateProfilePage() {
  const router = useRouter()

  // Step tracking
  const [currentStep, setCurrentStep] = useState(1)

  // Step 1 data
  const [companyName, setCompanyName] = useState('')
  const [companyWebsite, setCompanyWebsite] = useState('')
  const [companyIndustry, setCompanyIndustry] = useState('')
  const [companyRegion, setCompanyRegion] = useState('')

  // API response data
  const [brandData, setBrandData] = useState<TBrandData | null>(null)

  // Step 2 data
  const [reportContent, setReportContent] = useState('')

  // Step 3 data
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([])

  // Step 4 data
  const [competitors, setCompetitors] = useState<Competitor[]>([])
  const [competitorAnalysis, setCompetitorAnalysis] =
    useState<CompetitorAnalysisData | null>(null)

  // API hooks
  const collectProfile = useCollectProfile()
  const findCompetitors = useFindCompetitors()
  const saveProfile = useSaveProfile()

  // Step 1: Submit company details
  const handleStep1Submit = async (details: {
    companyName: string
    companyWebsite: string
    companyIndustry: string
    companyRegion?: string
  }) => {
    setCompanyName(details.companyName)
    setCompanyWebsite(details.companyWebsite)
    setCompanyIndustry(details.companyIndustry)
    setCompanyRegion(details.companyRegion || '')

    try {
      const result = await collectProfile.mutateAsync(details)
      setBrandData(result.brandData)
      setReportContent(generateReportContent(result.brandData))
      setSocialLinks(convertSocialLinks(result.socialLinks))
      setCurrentStep(2)
    } catch (error) {
      console.error('Failed to collect profile:', error)
    }
  }

  // Step 4: Find competitors
  const handleFindCompetitors = async () => {
    try {
      const result = await findCompetitors.mutateAsync({
        companyName,
        companyDescription: brandData?.companyOverview.mission.value || '',
        companyIndustry,
        companyRegion: companyRegion || undefined,
      })
      setCompetitorAnalysis(result)
      // Add competitors with IDs
      const competitorsWithIds = result.competitors.map((c, i) => ({
        ...c,
        id: `competitor_${Date.now()}_${i}`,
      }))
      setCompetitors(competitorsWithIds)
    } catch (error) {
      console.error('Failed to find competitors:', error)
    }
  }

  // Step 4: Save profile
  const handleFinish = async () => {
    try {
      const result = await saveProfile.mutateAsync({
        companyName,
        companyWebsite,
        companyIndustry,
        companyRegion,
        socialLinks,
        brandData: brandData || {},
        reportContent,
        competitors: competitors.map(({ id: _competitorId, ...rest }) => rest),
        competitorAnalysis: competitorAnalysis || undefined,
      })
      router.push(`/treasury/${result.companyId}`)
    } catch (error) {
      console.error('Failed to save profile:', error)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3, 4].map((step) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                step === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : step < currentStep
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {step < currentStep ? '✓' : step}
            </div>
            {step < 4 && (
              <div
                className={`h-0.5 w-8 ${step < currentStep ? 'bg-primary' : 'bg-muted'}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      {currentStep === 1 && (
        <StepCompanyDetails
          onSubmit={handleStep1Submit}
          isLoading={collectProfile.isPending}
          initialData={{
            companyName,
            companyWebsite,
            companyIndustry,
            companyRegion,
          }}
        />
      )}

      {currentStep === 2 && (
        <StepCompanyReport
          brandData={brandData}
          onBrandDataChange={setBrandData}
          reportContent={reportContent}
          onReportChange={setReportContent}
          onNext={() => setCurrentStep(3)}
          onBack={() => setCurrentStep(1)}
        />
      )}

      {currentStep === 3 && (
        <StepSocialLinks
          socialLinks={socialLinks}
          onSocialLinksChange={setSocialLinks}
          onNext={() => setCurrentStep(4)}
          onBack={() => setCurrentStep(2)}
        />
      )}

      {currentStep === 4 && (
        <StepCompetitorAnalysis
          competitors={competitors}
          onCompetitorsChange={setCompetitors}
          competitorAnalysis={competitorAnalysis}
          onFindCompetitors={handleFindCompetitors}
          isFinding={findCompetitors.isPending}
          onFinish={handleFinish}
          onBack={() => setCurrentStep(3)}
          isFinishing={saveProfile.isPending}
          finishError={saveProfile.error?.message}
        />
      )}
    </div>
  )
}
