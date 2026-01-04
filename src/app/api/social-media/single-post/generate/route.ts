import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCompanyById } from '@/services/company-service'
import { getInstagramProfileByCompanyId } from '@/services/instagram-service'
import { LLM } from '@/agents/tools/llm'
import { LLMModels } from '@/types'
import { AUTH_COOKIE_NAME } from '@/lib/constant'
import { z } from 'zod'

export const maxDuration = 60

// ============================================================================
// Types
// ============================================================================

type GenerateRequest = {
  companyId: string
  originalContent?: string // Optional - if empty, AI generates from scratch
  imagePromptHint?: string // Optional hint for image prompt
}

// ============================================================================
// Schema
// ============================================================================

const platformContentSchema = z.object({
  linkedin: z
    .string()
    .describe('Professional LinkedIn post with relevant hashtags'),
  facebook: z.string().describe('Engaging Facebook post, conversational tone'),
  instagram: z
    .string()
    .describe('Instagram caption with emojis and trending hashtags'),
  x: z.string().describe('Concise Twitter/X post under 280 characters'),
  tiktok: z
    .string()
    .describe('TikTok caption with trending hashtags and hooks'),
  image_prompt: z.string().describe('Detailed image generation prompt'),
})

// ============================================================================
// Route Handler
// ============================================================================

/**
 * POST /api/social-media/single-post/generate
 * Generate content for ALL platforms at once
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateRequest

    if (!body.companyId) {
      return NextResponse.json(
        { message: 'companyId is required' },
        { status: 400 }
      )
    }

    // Authenticate
    const cookieStore = await cookies()
    const userCookie = cookieStore.get(AUTH_COOKIE_NAME)
    if (!userCookie?.value) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // Get company context
    const company = await getCompanyById(body.companyId)
    if (!company) {
      return NextResponse.json(
        { message: 'Company not found' },
        { status: 404 }
      )
    }

    // Get Instagram profile for additional context
    const instagramProfile = await getInstagramProfileByCompanyId(
      body.companyId
    )

    // Build prompt
    const prompt = buildPrompt(
      {
        brand: company.brand,
        industry: company.industry,
        website: company.website,
        biography: instagramProfile?.biography,
      },
      body.originalContent,
      body.imagePromptHint
    )

    // Generate with AI
    const llm = new LLM(LLMModels.Gemini25Pro)
    const result = await llm.queryStructured(prompt, platformContentSchema)

    return NextResponse.json({
      success: true,
      original: body.originalContent || '',
      platforms: {
        linkedin: result.linkedin,
        facebook: result.facebook,
        instagram: result.instagram,
        x: result.x,
        tiktok: result.tiktok,
      },
      image_prompt: result.image_prompt,
    })
  } catch (error) {
    console.error('[Single Post Generate] Error:', error)
    return NextResponse.json(
      { message: 'Failed to generate content' },
      { status: 500 }
    )
  }
}

// ============================================================================
// Helpers
// ============================================================================

function buildPrompt(
  context: {
    brand: string
    industry: string
    website: string
    biography?: string
  },
  originalContent?: string,
  imagePromptHint?: string
): string {
  const hasContent = originalContent && originalContent.trim().length > 0

  return `You are a social media marketing expert creating content for multiple platforms.

## Brand Context
- Brand: ${context.brand}
- Industry: ${context.industry}
- Website: ${context.website}
${context.biography ? `- Bio: ${context.biography}` : ''}

## Task
${
  hasContent
    ? `Enhance and optimize the following content idea for each social media platform:\n\n"${originalContent}"`
    : `Create an engaging social media post idea for this brand. Make it valuable and engaging.`
}

## Platform Requirements

**LinkedIn:** Professional tone, thought leadership, business value, 1-3 relevant hashtags
**Facebook:** Conversational, engaging, community-focused, question or call-to-action
**Instagram:** Visual-friendly, emojis, 5-10 trending hashtags, casual/authentic
**X (Twitter):** Concise (under 280 chars), punchy, 1-2 hashtags max
**TikTok:** Hook in first line, trendy language, Gen-Z friendly, relevant hashtags

## Image Prompt
${
  imagePromptHint
    ? `Base the image on this hint: "${imagePromptHint}"`
    : 'Create a detailed image generation prompt that would visually represent this content.'
}

Create unique, optimized content for each platform that maintains the core message but adapts to each platform's style and audience.`
}
