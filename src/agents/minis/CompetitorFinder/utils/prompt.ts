export const COMPETITOR_FINDER_PROMPT = (
  brandName: string,
  description: string,
  industry: string,
  region: string | null,
  sources: Array<{ title: string; url: string; snippet?: string | undefined }>
) => `
You are a senior competitive intelligence analyst specializing in ${industry}.

═══════════════════════════════════════════════════════════════════════════════
COMPANY TO ANALYZE
═══════════════════════════════════════════════════════════════════════════════
Company Name: ${brandName}
Description: ${description || 'Not provided'}
Industry: ${industry}
Region: ${region || 'Global'}

═══════════════════════════════════════════════════════════════════════════════
RESEARCH SOURCES
═══════════════════════════════════════════════════════════════════════════════
${sources
  .slice(0, 25)
  .map(
    (s, i) =>
      `[Source ${i + 1}] ${s.title}
   URL: ${s.url}
   Content: ${(s.snippet || '').slice(0, 400)}`
  )
  .join('\n\n')}

═══════════════════════════════════════════════════════════════════════════════
COMPETITOR IDENTIFICATION RULES
═══════════════════════════════════════════════════════════════════════════════

1. FIND 3-6 REAL COMPETITORS using these sources:
   - First: Look for competitors EXPLICITLY mentioned in the sources above
   - Second: Use your knowledge of well-known competitors in this space
   - The goal is to find REAL companies that actually compete with ${brandName}

2. QUALITY OVER QUANTITY:
   - Only include companies that are REAL and operate in ${industry}
   - Each competitor should offer similar products/services to ${brandName}
   - Include a mix: market leaders, direct competitors, emerging players

3. FOR ${brandName} SPECIFICALLY:
   - Look for governance platforms, voting tools, or similar products
   - Consider both direct competitors and adjacent solutions
   - Include any competitor mentioned in "vs" or "alternative" contexts

4. REQUIRED FOR EACH COMPETITOR:
   - name: Official company/project name
   - websiteUrl: Their actual website URL (use sources or your knowledge)
   - description: What they actually do
   - Other fields: Use available info or "unknown"

5. EXCLUDE THESE:
   - ${brandName} itself
   - Generic directories, news sites, or aggregators
   - Companies that aren't actual competitors

═══════════════════════════════════════════════════════════════════════════════
OUTPUT FORMAT
═══════════════════════════════════════════════════════════════════════════════

{
  "competitors": [
    {
      "name": "Competitor Name",
      "websiteUrl": "https://competitor.com",
      "description": "What they do",
      "strengths": "strength1; strength2",
      "weaknesses": "weakness1; weakness2",
      "uniqueSellingPoints": "What makes them unique",
      "pricingStrategy": "premium|mid-market|budget|freemium",
      "pricingDetails": "Specific pricing or unknown",
      "targetCustomer": "Target market",
      "marketPosition": "leader|challenger|niche|emerging",
      "estimatedMarketShare": "X% or unknown",
      "coreProducts": "Main products/services",
      "keyFeatures": "Notable features",
      "technologyStack": "Known tech or unknown",
      "threatLevel": "low|medium|high",
      "threatReasoning": "Why this threat level",
      "socialMediaPresence": "Social presence or unknown",
      "contentStrategy": "Content approach or unknown"
    }
  ],
  "marketOverview": "2-3 sentences about the competitive landscape",
  "marketSize": "Market size if known",
  "marketConcentration": "fragmented|moderately-concentrated|consolidated|oligopoly",
  "competitionType": "What companies compete on",
  "entryBarriers": "Key barriers to entry",
  "industryTrends": "Current trends",
  "swotAnalysis": {
    "strengths": "Potential strengths for ${brandName}",
    "weaknesses": "Potential weaknesses",
    "opportunities": "Market opportunities",
    "threats": "Competitive threats"
  },
  "positioning": "Recommended positioning",
  "differentiationOpportunities": "How to differentiate",
  "competitiveAdvantages": "Advantages to build",
  "competitorResponses": "How competitors might respond",
  "strategicRecommendations": "3-5 actionable recommendations"
}

IMPORTANT:
- Return ONLY valid JSON
- Include REAL competitors that you know exist in this industry
- If sources mention competitors, definitely include them
- Use your knowledge of the ${industry} space to fill gaps
`
