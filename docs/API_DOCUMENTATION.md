# Elvz API Documentation

> **Version:** 1.0.0  
> **Base URL:** `/api`  
> **Last Updated:** December 27, 2025

This document provides comprehensive API documentation for the Elvz social media management platform. All endpoints are RESTful and return JSON responses.

---

## Table of Contents

1. [Authentication](#authentication)
2. [Health Check](#health-check)
3. [Instagram Integration](#instagram-integration)
4. [Social Media Campaigns](#social-media-campaigns)
5. [Single Post Generation](#single-post-generation)
6. [Company & Profile Management](#company--profile-management)
7. [Type Definitions](#type-definitions)
8. [Error Handling](#error-handling)

---

## Authentication

All protected endpoints require user authentication via HTTP-only cookie (`elvz_auth`). The cookie contains a JSON object with user information including `uid`.

### Authentication Flow

The platform uses Facebook Login for Business OAuth to connect Instagram accounts.

---

## Health Check

### `GET /api/health`

Health check endpoint to verify API status.

**Authentication:** None required

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-12-27T13:50:14.000Z"
}
```

---

## Instagram Integration

### `GET /api/auth/facebook/callback`

OAuth callback handler for Facebook/Instagram authentication. This endpoint is called by Facebook after user authorization.

**Authentication:** None (OAuth callback)

**Query Parameters:**

| Parameter | Type   | Required | Description                         |
| --------- | ------ | -------- | ----------------------------------- |
| `code`    | string | Yes      | Authorization code from Facebook    |
| `state`   | string | No       | State parameter for CSRF protection |
| `error`   | string | No       | Error code if authorization failed  |

**Success Behavior:**

- Exchanges code for short-lived token
- Converts to long-lived token (60 days validity)
- Fetches Facebook pages with linked Instagram accounts
- Stores connection data in secure cookie
- Redirects to `/elvz/soshie?success=true`

**Error Redirects:**

| Redirect URL                      | Cause                                   |
| --------------------------------- | --------------------------------------- |
| `/elvz/soshie?error=cancelled`    | User cancelled OAuth flow               |
| `/elvz/soshie?error=no_code`      | No authorization code received          |
| `/elvz/soshie?error=no_instagram` | No Instagram Business account connected |
| `/elvz/soshie?error=auth_failed`  | General authentication failure          |

**Connection Data Stored:**

```typescript
{
  instagram_username: string
  instagram_id: string
  page_name: string
  page_token: string
  profile_picture_url: string
  user_token: string
}
```

---

### `GET /api/instagram/connected`

Get list of connected Instagram accounts for the current user.

**Authentication:** Cookie-based (reads from `instagram_connection` cookie)

**Response (Success):**

```json
{
  "connections": [
    {
      "id": "ig_account_id",
      "instagram_username": "example_user",
      "instagram_id": "ig_account_id",
      "page_name": "Example Page",
      "profile_picture_url": "https://..."
    }
  ]
}
```

**Response (No Connection):**

```json
{
  "connections": []
}
```

---

### `DELETE /api/instagram/disconnect`

Disconnect the current Instagram account.

**Authentication:** Cookie-based

**Response (Success):**

```json
{
  "success": true
}
```

**Response (Error - 500):**

```json
{
  "error": "Failed to disconnect"
}
```

---

## Social Media Campaigns

### `GET /api/social-media/campaign/list`

Get all campaigns for a company with post counts.

**Authentication:** Required (cookie)

**Query Parameters:**

| Parameter   | Type   | Required | Description  |
| ----------- | ------ | -------- | ------------ |
| `companyId` | string | Yes      | Company UUID |

**Response (Success - 200):**

```json
{
  "success": true,
  "campaigns": [
    {
      "id": "campaign_uuid",
      "company_id": "company_uuid",
      "weekly_theme": "Summer Growth Campaign",
      "status": "draft" | "scheduled" | "active" | "completed",
      "start_date": "2025-12-30T00:00:00Z",
      "created_at": "2025-12-27T10:00:00Z",
      "total_posts": 7,
      "active_posts": 3
    }
  ]
}
```

**Error Responses:**

| Status | Response                                     |
| ------ | -------------------------------------------- |
| 400    | `{ "message": "companyId is required" }`     |
| 401    | `{ "message": "Unauthorized" }`              |
| 500    | `{ "message": "Failed to fetch campaigns" }` |

---

### `POST /api/social-media/campaign/plan`

Create a draft campaign with AI-generated content.

**Authentication:** Required (cookie)

**Timeout:** 120 seconds (for AI generation)

**Request Body:**

```typescript
{
  companyId: string;         // Required - Company UUID
  weeklyTheme?: string;      // Optional - Theme for the week
  useAI: boolean;            // Whether to use AI for content generation
  autoConfig?: boolean;      // If true, AI picks content types, categories, timing
  days?: DayPlan[];          // Optional - Custom day configurations
}
```

**DayPlan Type:**

```typescript
{
  day_index: number;         // 0-6 (Monday=0, Sunday=6)
  day_name: string;          // "Monday", "Tuesday", etc.
  enabled?: boolean;         // Whether this day is included
  content_types: string[];   // ["Photo", "Reel", "Carousel"]
  post_category: string;     // Post category ID (see below)
  best_time: string;         // "HH:MM" format
}
```

**Post Categories:**

| ID               | Name               | Description              |
| ---------------- | ------------------ | ------------------------ |
| `problem-solver` | The Problem Solver | Educational / Value      |
| `social-proof`   | The Social Proof   | Trust / Testimonials     |
| `contrarian`     | The Contrarian     | Thought Leadership       |
| `behind-scenes`  | Behind the Scenes  | Human Connection / Story |
| `interactive`    | The Interactive    | Engagement / Polls       |
| `trend-jacker`   | The Trend Jacker   | Relevance / News         |
| `curator`        | The Curator        | Resource Lists           |
| `soft-sell`      | The Soft Sell      | Feature Highlight        |
| `hard-sell`      | The Hard Sell      | Direct Conversion        |
| `meme`           | The Meme           | Humor / Relatability     |

**Response (Success - 200):**

```json
{
  "success": true,
  "weeklyTheme": "Empowering Your Digital Journey",
  "days": [
    {
      "day_index": 0,
      "day_name": "Monday",
      "content_types": ["Photo"],
      "post_category": "problem-solver",
      "caption": "🚀 Starting the week with a game-changer...",
      "image_prompt": "Modern office workspace with...",
      "best_time": "09:00"
    }
  ],
  "campaign": {
    "id": "campaign_uuid",
    "company_id": "company_uuid",
    "weekly_theme": "Empowering Your Digital Journey",
    "status": "draft",
    "created_at": "2025-12-27T10:00:00Z"
  },
  "posts": [
    {
      "id": "post_uuid",
      "campaign_id": "campaign_uuid",
      "company_id": "company_uuid",
      "day_index": 0,
      "platform": "instagram",
      "content_types": ["Photo"],
      "post_category": "problem-solver",
      "caption": "🚀 Starting the week...",
      "image_prompt": "Modern office workspace...",
      "best_time": "09:00",
      "active": false,
      "status": "draft"
    }
  ]
}
```

**Error Responses:**

| Status | Response                                            |
| ------ | --------------------------------------------------- |
| 400    | `{ "message": "companyId is required" }`            |
| 400    | `{ "message": "At least one day must be enabled" }` |
| 401    | `{ "message": "Unauthorized" }`                     |
| 401    | `{ "message": "Invalid user cookie" }`              |
| 404    | `{ "message": "Company not found" }`                |
| 500    | `{ "message": "Failed to create campaign plan" }`   |

---

### `GET /api/social-media/campaign/posts`

Get all posts for a specific campaign.

**Authentication:** Required (cookie)

**Query Parameters:**

| Parameter    | Type   | Required | Description   |
| ------------ | ------ | -------- | ------------- |
| `campaignId` | string | Yes      | Campaign UUID |

**Response (Success - 200):**

```json
{
  "success": true,
  "posts": [
    {
      "id": "post_uuid",
      "campaign_id": "campaign_uuid",
      "company_id": "company_uuid",
      "day_index": 0,
      "platform": "instagram",
      "content_types": ["Photo"],
      "post_category": "problem-solver",
      "caption": "🚀 Starting the week...",
      "image_prompt": "Modern office workspace...",
      "best_time": "09:00",
      "active": true,
      "status": "scheduled"
    }
  ]
}
```

**Error Responses:**

| Status | Response                                  |
| ------ | ----------------------------------------- |
| 400    | `{ "message": "campaignId is required" }` |
| 401    | `{ "message": "Unauthorized" }`           |
| 500    | `{ "message": "Failed to fetch posts" }`  |

---

### `POST /api/social-media/campaign/activate`

Activate a campaign and its posts (transition from draft to scheduled status).

**Authentication:** Required (cookie)

**Request Body:**

```typescript
{
  campaignId: string // Required - Campaign UUID
  startDate: string // Required - ISO date string for campaign start
}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "campaign": {
    "id": "campaign_uuid",
    "company_id": "company_uuid",
    "weekly_theme": "Empowering Your Digital Journey",
    "status": "scheduled",
    "start_date": "2025-12-30T00:00:00Z"
  },
  "posts": [
    {
      "id": "post_uuid",
      "active": true,
      "status": "scheduled"
    }
  ],
  "activatedPostsCount": 7
}
```

**Error Responses:**

| Status | Response                                                 |
| ------ | -------------------------------------------------------- |
| 400    | `{ "message": "campaignId and startDate are required" }` |
| 401    | `{ "message": "Unauthorized" }`                          |
| 404    | `{ "message": "Campaign not found" }`                    |
| 500    | `{ "message": "Failed to activate campaign" }`           |

---

## Single Post Generation

### `POST /api/social-media/single-post/generate`

Generate optimized content for ALL social media platforms at once using AI.

**Authentication:** Required (cookie)

**Timeout:** 60 seconds

**Request Body:**

```typescript
{
  companyId: string;         // Required - Company UUID
  originalContent?: string;  // Optional - Base content to enhance
  imagePromptHint?: string;  // Optional - Hint for image generation
}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "original": "Original content if provided...",
  "platforms": {
    "linkedin": "Professional LinkedIn post with relevant hashtags...",
    "facebook": "Engaging Facebook post with conversational tone...",
    "instagram": "Instagram caption with emojis 🚀 and #trending #hashtags",
    "x": "Concise X post under 280 chars #tech",
    "tiktok": "Hook in first line! 🎯 #fyp #trending"
  },
  "image_prompt": "Detailed AI image generation prompt..."
}
```

**Platform Content Guidelines:**

| Platform  | Style                                          | Limits          |
| --------- | ---------------------------------------------- | --------------- |
| LinkedIn  | Professional, thought leadership, 1-3 hashtags | No strict limit |
| Facebook  | Conversational, community-focused, CTA         | No strict limit |
| Instagram | Casual, emojis, 5-10 trending hashtags         | 2,200 chars     |
| X         | Concise, punchy, 1-2 hashtags                  | 280 characters  |
| TikTok    | Hook first, trendy language, Gen-Z friendly    | No strict limit |

**Error Responses:**

| Status | Response                                      |
| ------ | --------------------------------------------- |
| 400    | `{ "message": "companyId is required" }`      |
| 401    | `{ "message": "Unauthorized" }`               |
| 404    | `{ "message": "Company not found" }`          |
| 500    | `{ "message": "Failed to generate content" }` |

---

## Company & Profile Management

### `GET /api/v1/company`

Get company data with all related information.

**Authentication:** Required (cookie) or optional with `id` parameter

**Query Parameters:**

| Parameter | Type   | Required | Description                               |
| --------- | ------ | -------- | ----------------------------------------- |
| `id`      | string | No       | Company UUID (defaults to user's company) |

**Response (Success - 200):**

```json
{
  "company": {
    "id": "company_uuid",
    "brand": "Company Name",
    "website": "https://example.com",
    "industry": "Technology",
    "region": "North America",
    "social": [
      {
        "name": "instagram",
        "profileUsername": "example",
        "url": "https://instagram.com/example"
      }
    ],
    "user_id": "user_uuid"
  },
  "competitors": [
    {
      "id": "competitor_uuid",
      "name": "Competitor Inc",
      "websiteUrl": "https://competitor.com",
      "description": "Main competitor...",
      "threatLevel": "high"
    }
  ],
  "competitiveAnalysis": {
    "id": "analysis_uuid",
    "marketOverview": "The market is...",
    "swotAnalysis": { ... }
  },
  "documents": [
    {
      "id": "doc_uuid",
      "type": "brand_document",
      "content": { ... }
    }
  ],
  "instagramProfile": {
    "id": "profile_uuid",
    "username": "example",
    "biography": "Company bio...",
    "followersCount": 10000
  },
  "instagramPosts": [
    {
      "id": "post_uuid",
      "caption": "Post caption...",
      "likesCount": 500
    }
  ]
}
```

**Error Responses:**

| Status | Response                                        |
| ------ | ----------------------------------------------- |
| 401    | `{ "message": "Unauthorized" }`                 |
| 404    | `{ "message": "Company not found" }`            |
| 500    | `{ "message": "Failed to fetch company data" }` |

---

### `POST /api/v1/profile/collect`

Collect brand data and social links from company website using AI agents.

**Authentication:** None required

**Timeout:** 120 seconds

**Request Body:**

```typescript
{
  companyName: string;       // Required
  companyWebsite: string;    // Required
  companyIndustry: string;   // Required
  companyRegion?: string;    // Optional
}
```

**Response (Success - 200):**

```json
{
  "brandData": {
    "companyOverview": {
      "companyName": {
        "value": "Company Name",
        "confidence": "high",
        "source": "https://example.com",
        "verified": true
      },
      "industry": { ... },
      "founded": { ... },
      "location": { ... },
      "mission": { ... },
      "targetAudience": { ... },
      "keyDifferentiators": { ... }
    },
    "brandDocument": {
      "missionStatement": { ... },
      "visionStatement": { ... },
      "coreValues": { ... },
      "brandPromise": { ... },
      "brandPersonality": { ... },
      "targetAudience": { ... }
    },
    "servicesDocument": {
      "coreServicesOverview": { ... },
      "keyFeaturesAndBenefits": { ... },
      "pricingStructure": { ... },
      "servicePackages": { ... },
      "uniqueValuePropositions": { ... },
      "implementationProcess": { ... }
    },
    "marketAnalysis": {
      "marketSizeAndGrowth": { ... },
      "industryTrends": { ... },
      "targetMarketSegments": { ... },
      "marketOpportunities": { ... },
      "barriersToEntry": { ... },
      "regulatoryEnvironment": { ... }
    }
  },
  "socialLinks": {
    "website": {
      "url": "https://example.com",
      "username": null,
      "confidence": "high",
      "source": "user input",
      "reasoning": "Provided by user",
      "verified": true,
      "followerCount": null
    },
    "instagram": { ... },
    "facebook": { ... },
    "tiktok": { ... },
    "linkedin": { ... },
    "x": { ... },
    "youtube": { ... },
    "pinterest": { ... },
    "threads": { ... }
  }
}
```

**DataPoint Structure:**

```typescript
{
  value: string | null
  confidence: 'high' | 'medium' | 'low' | 'not_found'
  source: string | null
  verified: boolean
}
```

**Error Responses:**

| Status | Response                                                                                 |
| ------ | ---------------------------------------------------------------------------------------- |
| 400    | `{ "message": "Missing required fields: companyName, companyWebsite, companyIndustry" }` |
| 500    | `{ "message": "Failed to collect profile data" }`                                        |

---

### `POST /api/v1/profile/competitors`

Find competitors using AI with detailed analysis.

**Authentication:** None required

**Timeout:** 120 seconds

**Request Body:**

```typescript
{
  companyName: string;         // Required
  companyDescription: string;  // Optional but recommended
  companyIndustry: string;     // Required
  companyRegion?: string;      // Optional
}
```

**Response (Success - 200):**

```json
{
  "competitors": [
    {
      "name": "Competitor Inc",
      "websiteUrl": "https://competitor.com",
      "description": "Main competitor in the space...",
      "strengths": "Strong brand recognition...",
      "weaknesses": "Limited international presence...",
      "uniqueSellingPoints": "Best-in-class customer service...",
      "pricingStrategy": "premium",
      "pricingDetails": "$99-$499/month",
      "targetCustomer": "Enterprise companies",
      "marketPosition": "leader",
      "estimatedMarketShare": "25%",
      "coreProducts": "SaaS platform, Mobile app",
      "keyFeatures": "AI automation, Analytics",
      "technologyStack": "React, Node.js, AWS",
      "threatLevel": "high",
      "threatReasoning": "Direct competition...",
      "socialMediaPresence": "Strong on LinkedIn and Twitter",
      "contentStrategy": "Thought leadership focused"
    }
  ],
  "marketOverview": "The market is highly competitive...",
  "marketSize": "$5.2B in 2024",
  "marketConcentration": "fragmented",
  "competitionType": "oligopoly",
  "entryBarriers": "Medium - requires significant investment",
  "industryTrends": "AI adoption, consolidation",
  "swotAnalysis": {
    "strengths": "Innovative product...",
    "weaknesses": "Limited brand awareness...",
    "opportunities": "Growing market demand...",
    "threats": "Established competitors..."
  },
  "positioning": "Disruptive challenger",
  "differentiationOpportunities": "Focus on AI-first approach...",
  "competitiveAdvantages": "Superior technology...",
  "competitorResponses": "Expect price competition...",
  "strategicRecommendations": "Build partnerships..."
}
```

**Error Responses:**

| Status | Response                                                                 |
| ------ | ------------------------------------------------------------------------ |
| 400    | `{ "message": "Missing required fields: companyName, companyIndustry" }` |
| 500    | `{ "message": "Failed to find competitors" }`                            |

---

### `POST /api/v1/profile/save`

Save complete company profile to database.

**Authentication:** Required (cookie)

**Timeout:** 180 seconds

**Request Body:**

```typescript
{
  companyName: string;                    // Required
  companyWebsite: string;                 // Required
  companyIndustry: string;                // Required
  companyRegion: string;                  // Required (can be empty string)
  socialLinks: SocialLink[];              // Array of social links
  brandData: TBrandData | {};             // Brand data from collect endpoint
  reportContent: string;                  // Generated report content
  competitors: Competitor[];              // Competitor data
  competitorAnalysis?: CompetitorAnalysisData; // Full analysis data
}
```

**SocialLink Type:**

```typescript
{
  id: string;
  platform: string;    // "instagram", "facebook", "linkedin", etc.
  url: string;
  username?: string;
}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "companyId": "company_uuid",
  "documentId": "document_uuid",
  "competitorsCreated": 5,
  "competitiveAnalysisId": "analysis_uuid",
  "instagramProfileId": "instagram_profile_uuid"
}
```

**Side Effects:**

- Creates company record
- Creates brand document (if brandData provided)
- Creates competitor records (if competitors provided)
- Creates competitive analysis (if competitorAnalysis provided)
- Fetches and stores Instagram profile data (if Instagram link provided)
- Fetches and stores recent Instagram posts

**Error Responses:**

| Status | Response                                                                                 |
| ------ | ---------------------------------------------------------------------------------------- |
| 400    | `{ "message": "Missing required fields: companyName, companyWebsite, companyIndustry" }` |
| 401    | `{ "message": "Unauthorized: User not authenticated" }`                                  |
| 401    | `{ "message": "Invalid user cookie" }`                                                   |
| 500    | `{ "message": "Failed to save profile" }`                                                |

---

## Type Definitions

### Standard Error Response

```typescript
{
  message: string;
  details?: Record<string, unknown>;
}
```

### Confidence Levels

```typescript
type Confidence = 'high' | 'medium' | 'low' | 'not_found'
```

### Campaign Status

```typescript
type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'completed'
```

### Post Status

```typescript
type PostStatus = 'draft' | 'scheduled' | 'published' | 'failed'
```

### Pricing Strategy

```typescript
type PricingStrategy = 'premium' | 'mid-market' | 'budget' | 'freemium'
```

### Market Position

```typescript
type MarketPosition = 'leader' | 'challenger' | 'niche' | 'emerging'
```

### Threat Level

```typescript
type ThreatLevel = 'low' | 'medium' | 'high'
```

### Social Media Platforms

```typescript
type Platform =
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'x'
  | 'tiktok'
  | 'youtube'
  | 'pinterest'
  | 'threads'
```

---

## Error Handling

All endpoints follow a consistent error response format:

```json
{
  "message": "Human-readable error message"
}
```

### HTTP Status Codes

| Code | Description                                      |
| ---- | ------------------------------------------------ |
| 200  | Success                                          |
| 400  | Bad Request - Missing or invalid parameters      |
| 401  | Unauthorized - Authentication required or failed |
| 404  | Not Found - Resource doesn't exist               |
| 500  | Internal Server Error - Server-side failure      |

### Common Error Messages

| Endpoint Category | Error Message                  | Cause                         |
| ----------------- | ------------------------------ | ----------------------------- |
| All Protected     | "Unauthorized"                 | Missing auth cookie           |
| All Protected     | "Invalid user cookie"          | Malformed cookie data         |
| Campaign/Company  | "companyId is required"        | Missing company ID parameter  |
| Campaign          | "campaignId is required"       | Missing campaign ID parameter |
| Profile           | "Missing required fields: ..." | Missing required fields       |
| Resource Access   | "Company not found"            | Invalid company ID            |
| Resource Access   | "Campaign not found"           | Invalid campaign ID           |

---

## Rate Limits & Timeouts

| Endpoint                                      | Max Duration | Notes                             |
| --------------------------------------------- | ------------ | --------------------------------- |
| `POST /api/social-media/campaign/plan`        | 120 seconds  | AI content generation             |
| `POST /api/social-media/single-post/generate` | 60 seconds   | Multi-platform AI generation      |
| `POST /api/v1/profile/collect`                | 120 seconds  | AI data collection                |
| `POST /api/v1/profile/competitors`            | 120 seconds  | AI competitor analysis            |
| `POST /api/v1/profile/save`                   | 180 seconds  | Profile save with Instagram fetch |
| All other endpoints                           | Default      | Standard Next.js timeout          |

---

## Environment Variables Required

```bash
# Facebook/Instagram OAuth
NEXT_PUBLIC_FB_CLIENT_ID=your_fb_app_id
FACEBOOK_APP_SECRET=your_fb_app_secret
FB_CLIENT_SECRET=your_fb_client_secret
NEXT_PUBLIC_FB_REDIRECT_URI=https://yourdomain.com/api/auth/facebook/callback

# Other required variables (database, AI services, etc.)
# ... (refer to .env.example)
```

---

## Notes for Backend Developers

1. **Cookie-Based Auth**: Most endpoints use cookie-based authentication with the `elvz_auth` cookie. Ensure cookies are properly handled in your API client.

2. **Long-Running Requests**: Several endpoints have extended timeouts for AI processing. Implement appropriate timeouts in your client.

3. **Instagram Connection**: The Instagram connection is currently stored in cookies (temporary demo approach). Production implementation should store in database.

4. **AI Content Generation**: Campaign and post generation use Google's Gemini 2.5 Pro model. Response times vary based on content complexity.

5. **Idempotency**: POST endpoints for creating resources are NOT idempotent. Multiple calls will create duplicate records.

6. **Date Formats**: All dates are in ISO 8601 format (e.g., `2025-12-27T13:50:14.000Z`). Time values for posts are in `HH:MM` format.

---

## cURL Examples

### Health Check

```bash
curl -X GET "https://yourdomain.com/api/health"
```

### Get Connected Instagram Accounts

```bash
curl -X GET "https://yourdomain.com/api/instagram/connected" \
  -H "Cookie: instagram_connection=<cookie_value>"
```

### Disconnect Instagram

```bash
curl -X DELETE "https://yourdomain.com/api/instagram/disconnect" \
  -H "Cookie: instagram_connection=<cookie_value>"
```

### List Campaigns

```bash
curl -X GET "https://yourdomain.com/api/social-media/campaign/list?companyId=<company_uuid>" \
  -H "Cookie: elvz_auth=<auth_cookie>"
```

### Create Campaign Plan (AI-Generated)

```bash
curl -X POST "https://yourdomain.com/api/social-media/campaign/plan" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<auth_cookie>" \
  -d '{
    "companyId": "<company_uuid>",
    "useAI": true,
    "autoConfig": true,
    "weeklyTheme": "Innovation Week"
  }'
```

### Create Campaign Plan (Manual Config)

```bash
curl -X POST "https://yourdomain.com/api/social-media/campaign/plan" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<auth_cookie>" \
  -d '{
    "companyId": "<company_uuid>",
    "useAI": true,
    "autoConfig": false,
    "days": [
      {
        "day_index": 0,
        "day_name": "Monday",
        "enabled": true,
        "content_types": ["Photo"],
        "post_category": "problem-solver",
        "best_time": "09:00"
      },
      {
        "day_index": 1,
        "day_name": "Tuesday",
        "enabled": true,
        "content_types": ["Reel"],
        "post_category": "behind-scenes",
        "best_time": "12:00"
      }
    ]
  }'
```

### Get Campaign Posts

```bash
curl -X GET "https://yourdomain.com/api/social-media/campaign/posts?campaignId=<campaign_uuid>" \
  -H "Cookie: elvz_auth=<auth_cookie>"
```

### Activate Campaign

```bash
curl -X POST "https://yourdomain.com/api/social-media/campaign/activate" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<auth_cookie>" \
  -d '{
    "campaignId": "<campaign_uuid>",
    "startDate": "2025-12-30T00:00:00.000Z"
  }'
```

### Generate Single Post (All Platforms)

```bash
curl -X POST "https://yourdomain.com/api/social-media/single-post/generate" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<auth_cookie>" \
  -d '{
    "companyId": "<company_uuid>",
    "originalContent": "Launching our new AI-powered feature today!",
    "imagePromptHint": "Modern tech product launch with celebration"
  }'
```

### Get Company Data

```bash
# Get user's company
curl -X GET "https://yourdomain.com/api/v1/company" \
  -H "Cookie: user=<user_cookie>"

# Get specific company by ID
curl -X GET "https://yourdomain.com/api/v1/company?id=<company_uuid>" \
  -H "Cookie: user=<user_cookie>"
```

### Collect Profile Data

```bash
curl -X POST "https://yourdomain.com/api/v1/profile/collect" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Inc",
    "companyWebsite": "https://acme.com",
    "companyIndustry": "Technology",
    "companyRegion": "North America"
  }'
```

### Find Competitors

```bash
curl -X POST "https://yourdomain.com/api/v1/profile/competitors" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Inc",
    "companyDescription": "SaaS platform for project management",
    "companyIndustry": "Technology",
    "companyRegion": "Global"
  }'
```

### Save Profile

```bash
curl -X POST "https://yourdomain.com/api/v1/profile/save" \
  -H "Content-Type: application/json" \
  -H "Cookie: elvz_auth=<auth_cookie>" \
  -d '{
    "companyName": "Acme Inc",
    "companyWebsite": "https://acme.com",
    "companyIndustry": "Technology",
    "companyRegion": "North America",
    "socialLinks": [
      {
        "id": "1",
        "platform": "instagram",
        "url": "https://instagram.com/acmeinc",
        "username": "acmeinc"
      },
      {
        "id": "2",
        "platform": "linkedin",
        "url": "https://linkedin.com/company/acmeinc"
      }
    ],
    "brandData": {},
    "reportContent": "",
    "competitors": []
  }'
```

---

## Quick Reference Card

### Endpoint Summary

| Method   | Endpoint                                 | Auth | Purpose                         |
| -------- | ---------------------------------------- | ---- | ------------------------------- |
| `GET`    | `/api/health`                            | ❌   | Health check                    |
| `GET`    | `/api/auth/facebook/callback`            | ❌   | OAuth callback                  |
| `GET`    | `/api/instagram/connected`               | 🍪   | List connected accounts         |
| `DELETE` | `/api/instagram/disconnect`              | 🍪   | Disconnect account              |
| `GET`    | `/api/social-media/campaign/list`        | ✅   | List campaigns                  |
| `POST`   | `/api/social-media/campaign/plan`        | ✅   | Create campaign                 |
| `GET`    | `/api/social-media/campaign/posts`       | ✅   | Get campaign posts              |
| `POST`   | `/api/social-media/campaign/activate`    | ✅   | Activate campaign               |
| `POST`   | `/api/social-media/single-post/generate` | ✅   | Generate multi-platform content |
| `GET`    | `/api/v1/company`                        | ✅   | Get company data                |
| `POST`   | `/api/v1/profile/collect`                | ❌   | Collect brand data (AI)         |
| `POST`   | `/api/v1/profile/competitors`            | ❌   | Find competitors (AI)           |
| `POST`   | `/api/v1/profile/save`                   | ✅   | Save complete profile           |

**Legend:** ✅ = Auth required (elvz_auth cookie) | 🍪 = Uses instagram_connection cookie | ❌ = No auth

### Content Types for Posts

```
Photo | Reel | Carousel | Story
```

### Post Categories Quick Reference

```
problem-solver | social-proof | contrarian | behind-scenes | interactive
trend-jacker   | curator      | soft-sell  | hard-sell     | meme
```

### Status Values

**Campaign:** `draft` → `scheduled` → `active` → `completed`

**Post:** `draft` → `scheduled` → `published` | `failed`

---

## Changelog

| Version | Date       | Changes               |
| ------- | ---------- | --------------------- |
| 1.0.0   | 2025-12-27 | Initial documentation |
