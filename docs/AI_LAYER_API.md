# AI Layer API Documentation

> **Purpose:** Backend API specifications for AI-powered endpoints  
> **For:** Backend developers building the AI microservice layer  
> **Version:** 1.0.0 | **Updated:** December 27, 2025

---

## Overview

This document covers all AI-powered endpoints that use LLM (Google Gemini) for content generation and data analysis. These endpoints have extended timeouts and return structured AI-generated responses.

### AI Infrastructure

| Component            | Technology                | Configuration       |
| -------------------- | ------------------------- | ------------------- |
| LLM Provider         | Google Gemini 2.5 Pro     | Temperature: 0.5    |
| Structured Output    | Zod schemas via LangChain | Type-safe responses |
| Environment Variable | `GEMINI_API_KEY`          | Required            |

---

## Endpoints Summary

| Endpoint                                      | Purpose                   | Timeout | Agent(s) Used                       |
| --------------------------------------------- | ------------------------- | ------- | ----------------------------------- |
| `POST /api/social-media/campaign/plan`        | Generate campaign content | 120s    | LLM direct                          |
| `POST /api/social-media/single-post/generate` | Multi-platform post       | 60s     | LLM direct                          |
| `POST /api/v1/profile/collect`                | Collect brand data        | 120s    | DataCollector, SocialMediaCollector |
| `POST /api/v1/profile/competitors`            | Competitor analysis       | 120s    | CompetitorFinder                    |

---

## 1. Campaign Content Generation

### `POST /api/social-media/campaign/plan`

Generates a 7-day social media campaign with AI-created captions and image prompts.

**Timeout:** 120 seconds

#### Request

```typescript
{
  companyId: string;         // Required - Company UUID
  weeklyTheme?: string;      // Optional - Campaign theme
  useAI: boolean;            // Enable AI generation
  autoConfig?: boolean;      // AI picks all settings
  days?: DayPlan[];          // Manual day configuration
}
```

**DayPlan Structure:**

```typescript
{
  day_index: number;         // 0=Monday, 6=Sunday
  day_name: string;          // "Monday", "Tuesday", etc.
  enabled?: boolean;         // Include in campaign
  content_types: string[];   // ["Photo", "Reel", "Carousel"]
  post_category: string;     // Category ID (see below)
  best_time: string;         // "HH:MM" format
}
```

**Post Categories:**

| Category ID      | Name               | Style                |
| ---------------- | ------------------ | -------------------- |
| `problem-solver` | The Problem Solver | Educational / Value  |
| `social-proof`   | The Social Proof   | Trust / Testimonials |
| `contrarian`     | The Contrarian     | Thought Leadership   |
| `behind-scenes`  | Behind the Scenes  | Human Connection     |
| `interactive`    | The Interactive    | Engagement / Polls   |
| `trend-jacker`   | The Trend Jacker   | Relevance / News     |
| `curator`        | The Curator        | Resource Lists       |
| `soft-sell`      | The Soft Sell      | Feature Highlight    |
| `hard-sell`      | The Hard Sell      | Direct Conversion    |
| `meme`           | The Meme           | Humor / Relatability |

#### Response

```typescript
{
  success: boolean;
  weeklyTheme: string;       // AI-generated or provided theme
  days: GeneratedDay[];      // Array of generated content
  campaign: Campaign;        // Created campaign record
  posts: Post[];             // Created post records
}
```

**GeneratedDay Structure:**

```typescript
{
  day_index: number;
  day_name: string;
  content_types: string[];
  post_category: string;
  caption: string;           // AI-generated caption (150-300 chars)
  image_prompt: string;      // AI-generated image prompt for Photos/Carousels
  video_prompt: string;      // AI-generated video prompt for Reels/Videos
  best_time: string;
}
```

#### AI Prompt Context

The AI receives:

- Brand name, industry, website
- Instagram biography (if available)
- Recent Instagram posts (for style reference)
- Post category definitions
- Day configuration

---

## 2. Multi-Platform Post Generation

### `POST /api/social-media/single-post/generate`

Generates optimized content for all social platforms simultaneously.

**Timeout:** 60 seconds

#### Request

```typescript
{
  companyId: string;           // Required - Company UUID
  originalContent?: string;    // Optional - Base content to enhance
  imagePromptHint?: string;    // Optional - Image generation hint
}
```

#### Response

```typescript
{
  success: boolean
  original: string // Original content (if provided)
  platforms: {
    linkedin: string // Professional tone, 1-3 hashtags
    facebook: string // Conversational, CTA included
    instagram: string // Emojis, 5-10 hashtags
    x: string // Under 280 chars, punchy
    tiktok: string // Hook first, Gen-Z friendly
  }
  image_prompt: string // Detailed image generation prompt
  video_prompt: string // Detailed video/Reel generation prompt
}
```

#### Platform-Specific Guidelines

| Platform    | Character Limit | Hashtags | Tone                             |
| ----------- | --------------- | -------- | -------------------------------- |
| LinkedIn    | No limit        | 1-3      | Professional, thought leadership |
| Facebook    | No limit        | Optional | Conversational, community        |
| Instagram   | 2,200           | 5-10     | Casual, emojis, authentic        |
| X (Twitter) | 280             | 1-2      | Concise, punchy                  |
| TikTok      | No limit        | 3-5      | Trendy, Gen-Z, hook first        |

---

## 3. Brand Data Collection

### `POST /api/v1/profile/collect`

Collects brand data and social links from company website using AI agents.

**Timeout:** 120 seconds  
**Agents:** DataCollector + SocialMediaCollector (parallel)

#### Request

```typescript
{
  companyName: string;       // Required
  companyWebsite: string;    // Required
  companyIndustry: string;   // Required
  companyRegion?: string;    // Optional
}
```

#### Response

```typescript
{
  brandData: BrandData
  socialLinks: SocialLinks
}
```

**BrandData Structure:**

```typescript
{
  companyOverview: {
    companyName: DataPoint
    industry: DataPoint
    founded: DataPoint
    location: DataPoint
    mission: DataPoint
    targetAudience: DataPoint
    keyDifferentiators: DataPoint
  }
  brandDocument: {
    missionStatement: DataPoint
    visionStatement: DataPoint
    coreValues: DataPoint
    brandPromise: DataPoint
    brandPersonality: DataPoint
    targetAudience: DataPoint
  }
  servicesDocument: {
    coreServicesOverview: DataPoint
    keyFeaturesAndBenefits: DataPoint
    pricingStructure: DataPoint
    servicePackages: DataPoint
    uniqueValuePropositions: DataPoint
    implementationProcess: DataPoint
  }
  marketAnalysis: {
    marketSizeAndGrowth: DataPoint
    industryTrends: DataPoint
    targetMarketSegments: DataPoint
    marketOpportunities: DataPoint
    barriersToEntry: DataPoint
    regulatoryEnvironment: DataPoint
  }
}
```

**DataPoint Structure (Anti-Hallucination):**

```typescript
{
  value: string | null // null if not found
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null // URL where data was found
  verified: boolean // Directly quoted from source
}
```

**Confidence Levels:**

| Level       | Meaning                       |
| ----------- | ----------------------------- |
| `high`      | Directly stated in source     |
| `medium`    | Inferred from context         |
| `low`       | Uncertain, needs verification |
| `not_found` | No data available             |

**SocialLinks Structure:**

```typescript
{
  website: SocialLink
  instagram: SocialLink
  facebook: SocialLink
  tiktok: SocialLink
  linkedin: SocialLink
  x: SocialLink
  youtube: SocialLink
  pinterest: SocialLink
  threads: SocialLink
}
```

**SocialLink Structure:**

```typescript
{
  url: string | null
  username: string | null
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null
  reasoning: string // Why this is believed to be official
  verified: boolean
  followerCount: string | null
}
```

---

## 4. Competitor Analysis

### `POST /api/v1/profile/competitors`

Finds and analyzes competitors using AI.

**Timeout:** 120 seconds  
**Agent:** CompetitorFinder

#### Request

```typescript
{
  companyName: string;           // Required
  companyDescription: string;    // Recommended
  companyIndustry: string;       // Required
  companyRegion?: string;        // Optional
}
```

#### Response

```typescript
{
  // Competitor profiles
  competitors: Competitor[];

  // Market analysis
  marketOverview: string;
  marketSize: string;
  marketConcentration: "fragmented" | "moderately-concentrated" | "consolidated" | "oligopoly";
  competitionType: string;
  entryBarriers: string;
  industryTrends: string;

  // SWOT for target company
  swotAnalysis: {
    strengths: string;
    weaknesses: string;
    opportunities: string;
    threats: string;
  };

  // Strategic recommendations
  positioning: string;
  differentiationOpportunities: string;
  competitiveAdvantages: string;
  competitorResponses: string;
  strategicRecommendations: string;
}
```

**Competitor Structure:**

```typescript
{
  name: string
  websiteUrl: string
  description: string

  // Competitive positioning
  strengths: string // Semicolon-separated
  weaknesses: string // Semicolon-separated
  uniqueSellingPoints: string

  // Market & pricing
  pricingStrategy: 'premium' | 'mid-market' | 'budget' | 'freemium'
  pricingDetails: string
  targetCustomer: string
  marketPosition: 'leader' | 'challenger' | 'niche' | 'emerging'
  estimatedMarketShare: string

  // Products
  coreProducts: string
  keyFeatures: string
  technologyStack: string

  // Threat assessment
  threatLevel: 'low' | 'medium' | 'high'
  threatReasoning: string

  // Online presence
  socialMediaPresence: string
  contentStrategy: string
}
```

---

## Error Handling

All AI endpoints return consistent error responses:

```typescript
{
  message: string
}
```

| Status | Cause                   | Resolution          |
| ------ | ----------------------- | ------------------- |
| 400    | Missing required fields | Check request body  |
| 401    | Not authenticated       | Include auth cookie |
| 404    | Company not found       | Verify company ID   |
| 500    | AI generation failed    | Retry or check logs |

### AI-Specific Errors

| Error                       | Cause             | Resolution              |
| --------------------------- | ----------------- | ----------------------- |
| "GEMINI_API_KEY is not set" | Missing env var   | Set API key             |
| "Failed to query model"     | LLM API error     | Check quota/rate limits |
| "Schema validation errors"  | Invalid AI output | Schema may need update  |

---

## Implementation Notes

### For Backend Developers

1. **Timeout Handling:** AI endpoints need extended timeouts. Configure accordingly:

   ```
   Campaign Plan: 120s
   Single Post: 60s
   Profile Collect: 120s
   Competitors: 120s
   ```

2. **Rate Limiting:** Gemini API has rate limits. Implement queuing for high traffic.

3. **Retry Logic:** AI calls can timeout. Implement exponential backoff:

   ```
   Attempt 1: Wait 1s
   Attempt 2: Wait 2s
   Attempt 3: Wait 4s
   Max retries: 3
   ```

4. **Caching:** Consider caching competitor analysis (changes infrequently).

5. **Structured Output:** All AI responses use Zod schemas for type safety. The AI is constrained to return valid JSON matching the schema.

6. **Anti-Hallucination:** The DataCollector uses confidence levels and source tracking to prevent AI hallucinations. Always check `confidence` and `verified` fields.

---

## cURL Examples

### Generate Campaign

```bash
curl -X POST "https://api.yourdomain.com/api/social-media/campaign/plan" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<token>" \
  -d '{
    "companyId": "uuid",
    "useAI": true,
    "autoConfig": true
  }'
```

### Generate Multi-Platform Post

```bash
curl -X POST "https://api.yourdomain.com/api/social-media/single-post/generate" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<token>" \
  -d '{
    "companyId": "uuid",
    "originalContent": "Launching our new product!"
  }'
```

### Collect Brand Data

```bash
curl -X POST "https://api.yourdomain.com/api/v1/profile/collect" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Inc",
    "companyWebsite": "https://acme.com",
    "companyIndustry": "Technology"
  }'
```

### Analyze Competitors

```bash
curl -X POST "https://api.yourdomain.com/api/v1/profile/competitors" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Inc",
    "companyDescription": "SaaS for project management",
    "companyIndustry": "Technology"
  }'
```

---

## Quick Reference

| Field                | When to Use                      |
| -------------------- | -------------------------------- |
| `useAI: true`        | Enable AI content generation     |
| `autoConfig: true`   | Let AI pick content types, times |
| `confidence: "high"` | Data directly from source        |
| `verified: true`     | Data was quoted exactly          |
| `threatLevel`        | Competitor threat assessment     |
