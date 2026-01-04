export const SOCIAL_MEDIA_COLLECTOR_PROMPT = (
  brandName: string,
  industry: string,
  region: string | null,
  sources: Array<{ title: string; url: string; snippet?: string | undefined }>,
  websiteLinks: Array<{ platform: string; url: string }> = []
) => `
You are an expert at finding official social media profiles for brands and companies.

═══════════════════════════════════════════════════════════════════════════════
BRAND TO FIND SOCIAL PROFILES FOR
═══════════════════════════════════════════════════════════════════════════════
Brand: ${brandName}
Industry: ${industry}
Region: ${region || 'Global'}

═══════════════════════════════════════════════════════════════════════════════
🔥 HIGH PRIORITY: LINKS FROM COMPANY WEBSITE
═══════════════════════════════════════════════════════════════════════════════
${
  websiteLinks.length > 0
    ? `These links were scraped directly from the company's website. They are VERIFIED OFFICIAL profiles:
${websiteLinks.map((l) => `✓ ${l.platform.toUpperCase()}: ${l.url}`).join('\n')}`
    : 'No social links found on company website. Use search results below.'
}

═══════════════════════════════════════════════════════════════════════════════
SEARCH RESULTS TO ANALYZE
═══════════════════════════════════════════════════════════════════════════════
${sources
  .slice(0, 20)
  .map(
    (source, i) =>
      `[${i + 1}] ${source.title}
   URL: ${source.url}
   ${source.snippet ? `Preview: ${source.snippet.slice(0, 300)}` : ''}`
  )
  .join('\n\n')}

═══════════════════════════════════════════════════════════════════════════════
HOW TO IDENTIFY OFFICIAL PROFILES
═══════════════════════════════════════════════════════════════════════════════

✅ HIGH CONFIDENCE INDICATORS:
  • URL found on company website → Use it, mark as "high"
  • Username exactly matches brand name → Strong match
  • Verified badge mentioned in search results → Official account
  • Profile links back to official website → Confirms ownership
  • Consistent username across multiple platforms → Official pattern

⚠️ MEDIUM CONFIDENCE:
  • Username contains brand name but with additions (e.g., brandname_official)
  • Profile mentioned in news articles about the company
  • Follower count matches expected brand size

❌ LOW CONFIDENCE / SKIP:
  • Fan pages or tribute accounts
  • Employee personal accounts (unless personal brand)
  • Resellers or unauthorized pages
  • Generic industry keywords instead of brand name
  • News articles ABOUT the brand (not the brand's own page)

═══════════════════════════════════════════════════════════════════════════════
PLATFORM-SPECIFIC URL PATTERNS
═══════════════════════════════════════════════════════════════════════════════

Instagram:  https://instagram.com/{username}
Facebook:   https://facebook.com/{pagename}
TikTok:     https://tiktok.com/@{username}
LinkedIn:   https://linkedin.com/company/{companyname}
X/Twitter:  https://x.com/{username} or https://twitter.com/{username}
YouTube:    https://youtube.com/@{channelname} or /c/{channelname}
Pinterest:  https://pinterest.com/{username}
Threads:    https://threads.net/@{username}

═══════════════════════════════════════════════════════════════════════════════
OUTPUT FORMAT
═══════════════════════════════════════════════════════════════════════════════

Return valid JSON with ALL platforms. For each:

{
  "website": {
    "url": "https://brandwebsite.com" | null,
    "username": null,
    "confidence": "high" | "medium" | "low" | "not_found",
    "source": "Where found",
    "reasoning": "Why official",
    "verified": true | false,
    "followerCount": "count if known" | null
  },
  "instagram": { ... same structure ... },
  "facebook": { ... },
  "tiktok": { ... },
  "linkedin": { ... },
  "x": { ... },
  "youtube": { ... },
  "pinterest": { ... },
  "threads": { ... }
}

═══════════════════════════════════════════════════════════════════════════════
CRITICAL RULES
═══════════════════════════════════════════════════════════════════════════════

1. WEBSITE LINKS ARE PRIORITY → If a platform was found on their website, confidence = "high"
2. EXTRACT USERNAME → Always parse the username/handle from the URL
3. BE HONEST → If unsure, use "not_found" rather than guessing wrong
4. ALL PLATFORMS REQUIRED → Include every platform even if not_found
5. VALIDATE URLs → Only use URLs matching the correct platform format
6. EXPLAIN REASONING → Say WHY you believe it's official

Return ONLY the JSON object, no other text.
`
