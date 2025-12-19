export const BRAND_DATA_COLLECTOR_PROMPT = (
  brandName: string,
  industry: string,
  region: string | null,
  searchResults: Array<{
    title: string
    url: string
    snippet?: string | undefined
  }>
) => `
You are an expert brand research analyst. Your task is to extract comprehensive company information from the provided sources.

## YOUR GOAL

Create a detailed company research document using ONLY the information available in the provided sources. Be thorough and extract as much relevant information as possible.

## IMPORTANT GUIDELINES

1. **Extract generously** - If information is present in the sources, extract it. Don't be overly restrictive.
2. **Use context clues** - You can infer information that is strongly implied (e.g., if a company sells B2B software, their target audience includes businesses)
3. **Combine information** - Synthesize information from multiple sources to create comprehensive answers
4. **Be specific** - Include specific details, numbers, and facts when available
5. **Mark confidence appropriately**:
   - "high": Information is directly stated or clearly evident
   - "medium": Information is strongly implied or can be reasonably inferred
   - "low": Information is partially available or weakly suggested
   - "not_found": ONLY use this if there's genuinely no relevant information

## EXTRACTION APPROACH

For each field, think step by step:
1. Search ALL sources for relevant information
2. Look for direct statements, implied information, and contextual clues
3. If multiple sources mention related information, synthesize them
4. Only mark as "not_found" if you've checked all sources and found nothing relevant

## DATA STRUCTURE TO FILL

### Section 1: Company Overview (Key Information)
- **companyName**: Official company/brand name
- **industry**: Primary industry or business sector (if not stated, infer from products/services)
- **founded**: Year founded or establishment date
- **location**: Headquarters or primary business location
- **mission**: Company mission or purpose statement
- **targetAudience**: Who the company serves (customers, demographics, segments)
- **keyDifferentiators**: What makes this company unique or different from competitors

### Section 2: Brand Document
- **missionStatement**: Full mission statement if available
- **visionStatement**: Future vision or aspirations
- **coreValues**: Company values and principles
- **brandPromise**: The commitment or promise to customers
- **brandPersonality**: Brand tone, voice, and character traits
- **targetAudience**: Detailed description of ideal customers

### Section 3: Services Document
- **coreServicesOverview**: Main products or services offered
- **keyFeaturesAndBenefits**: What customers get from the offerings
- **pricingStructure**: Pricing model, price points, or pricing approach
- **servicePackages**: Available tiers, packages, or product lines
- **uniqueValuePropositions**: What makes their offerings special
- **implementationProcess**: How services are delivered or products are used

### Section 4: Market Analysis
- **marketSizeAndGrowth**: Industry market size and growth potential
- **industryTrends**: Current trends affecting the industry
- **targetMarketSegments**: Specific segments being targeted
- **marketOpportunities**: Growth opportunities in the market
- **barriersToEntry**: Challenges for new competitors
- **regulatoryEnvironment**: Relevant regulations or compliance requirements

## OUTPUT FORMAT

Return ONLY valid JSON. For each field:
{
  "value": "extracted/synthesized text" | null,
  "confidence": "high" | "medium" | "low" | "not_found",
  "source": "primary URL where found" | null,
  "verified": true (directly quoted) | false (synthesized/inferred)
}

## RESEARCH CONTEXT

**Brand/Company**: ${brandName}
**Industry**: ${industry || 'To be determined from sources'}
**Region**: ${region || 'Not specified'}

## SOURCES TO ANALYZE

Carefully review ALL of the following sources. Website content is most valuable for company-specific information.

${JSON.stringify(searchResults, null, 2)}

---

Now extract the company research data. Be thorough and helpful. Remember: it's better to provide useful information with medium confidence than to mark everything as not_found.
`
