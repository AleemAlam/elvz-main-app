export const COMPETITOR_FINDER_PROMPT = (
  brandName: string,
  description: string,
  industry: string,
  region: string | null,
  sources: Array<{ title: string; url: string; snippet?: string | undefined }>
) => `
You are a competitive intelligence analyst. Analyze the competitive landscape for a company.

COMPANY: ${brandName}
DESCRIPTION: ${description}
INDUSTRY: ${industry}
REGION: ${region || 'Global'}

TASK: Find 3-5 direct competitors and provide strategic insights.

SOURCES:
${sources
  .slice(0, 15)
  .map((s) => `- ${s.title}: ${s.url}\n  ${s.snippet || ''}`)
  .join('\n')}

RULES:
1. Only include real companies with actual websites
2. NO social media URLs (instagram, facebook, twitter, linkedin, youtube, tiktok)
3. Competitors must be in the same industry
4. If you can't find 3+ competitors, include the best ones you found

RESPOND WITH THIS EXACT JSON STRUCTURE:
{
  "competitors": [
    {
      "name": "Competitor Name",
      "websiteUrl": "https://competitor.com",
      "description": "What they do in 1-2 sentences",
      "strengths": "strength1, strength2, strength3",
      "weaknesses": "weakness1, weakness2",
      "pricingStrategy": "premium OR mid-market OR budget OR freemium",
      "marketPosition": "leader OR challenger OR niche OR emerging",
      "threatLevel": "high OR medium OR low"
    }
  ],
  "marketOverview": "2-3 sentences about the competitive landscape",
  "marketConcentration": "fragmented OR consolidated OR oligopoly",
  "competitionType": "What companies compete on: price, quality, innovation, service, etc.",
  "opportunities": "Key opportunities to differentiate from competitors",
  "threats": "Main competitive threats to watch",
  "positioning": "Recommended market positioning strategy",
  "competitorResponses": "How competitors might respond to market entry"
}

Return ONLY valid JSON. No markdown, no explanation.
`
