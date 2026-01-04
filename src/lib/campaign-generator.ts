import { z } from 'zod'
import { LLM } from '@/agents/tools/llm'
import { LLMModels } from '@/types'

// ============================================================================
// Types
// ============================================================================

export type DayPlan = {
  day_index: number
  day_name: string
  enabled?: boolean
  content_types: string[]
  post_category: string
  best_time: string
}

export type GeneratedContent = {
  weekly_theme: string
  days: Array<{
    day_index: number
    day_name: string
    content_types: string[]
    post_category: string
    caption: string
    image_prompt: string
    best_time: string
  }>
}

// ============================================================================
// Post Categories
// ============================================================================

export const POST_CATEGORIES = [
  {
    id: 'problem-solver',
    name: 'The Problem Solver',
    description: 'Educational / Value',
  },
  {
    id: 'social-proof',
    name: 'The Social Proof',
    description: 'Trust / Testimonials',
  },
  {
    id: 'contrarian',
    name: 'The Contrarian',
    description: 'Thought Leadership / Debate',
  },
  {
    id: 'behind-scenes',
    name: 'Behind the Scenes',
    description: 'Human Connection / Story',
  },
  {
    id: 'interactive',
    name: 'The Interactive',
    description: 'Engagement / Polls',
  },
  {
    id: 'trend-jacker',
    name: 'The Trend Jacker',
    description: 'Relevance / News',
  },
  {
    id: 'curator',
    name: 'The Curator',
    description: 'Resource Lists / Top Tools',
  },
  {
    id: 'soft-sell',
    name: 'The Soft Sell',
    description: 'Feature Highlight / Benefits',
  },
  {
    id: 'hard-sell',
    name: 'The Hard Sell',
    description: 'Direct Conversion / Offers',
  },
  { id: 'meme', name: 'The Meme', description: 'Humor / Relatability' },
]

// ============================================================================
// Schemas
// ============================================================================

const generatedContentSchema = z.object({
  weekly_theme: z.string().describe('Catchy weekly theme for the campaign'),
  days: z.array(
    z.object({
      day_index: z.number().describe('Day index 0-6 (Monday=0, Sunday=6)'),
      day_name: z.string().describe('Day name (Monday, Tuesday, etc.)'),
      content_types: z.array(z.string()).describe('Content types for this day'),
      post_category: z.string().describe('Post category ID'),
      caption: z
        .string()
        .describe('Engaging social media caption with emojis and hashtags'),
      image_prompt: z
        .string()
        .describe('Detailed image generation prompt for visual content'),
      best_time: z.string().describe('Best posting time in HH:MM format'),
    })
  ),
})

// ============================================================================
// Campaign Generator
// ============================================================================

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]
const DEFAULT_CATEGORIES = [
  'problem-solver',
  'social-proof',
  'behind-scenes',
  'interactive',
  'soft-sell',
  'meme',
  'trend-jacker',
]

/**
 * Generate campaign content using Gemini AI
 */
export async function generateCampaignContent(
  companyContext: {
    brand: string
    industry: string
    website: string
    biography?: string
    recentPosts?: string[]
  },
  dayPlans: DayPlan[],
  existingTheme?: string,
  autoConfig?: boolean // If true, AI picks content types, categories, timing
): Promise<GeneratedContent> {
  const llm = new LLM(LLMModels.Gemini25Pro)

  const prompt = buildPrompt(
    companyContext,
    dayPlans,
    existingTheme,
    autoConfig
  )
  const result = await llm.queryStructured(prompt, generatedContentSchema)

  if (autoConfig) {
    // Full auto: AI picks everything
    return result
  }

  // Manual config: preserve user's settings, only use AI content
  const daysWithCategory = result.days.map((day, i) => ({
    ...day,
    content_types: dayPlans[i]?.content_types || day.content_types,
    post_category: dayPlans[i]?.post_category || day.post_category,
    best_time: dayPlans[i]?.best_time || day.best_time,
  }))

  return {
    weekly_theme: result.weekly_theme,
    days: daysWithCategory,
  }
}

function buildPrompt(
  context: {
    brand: string
    industry: string
    website: string
    biography?: string
    recentPosts?: string[]
  },
  dayPlans: DayPlan[],
  existingTheme?: string,
  _autoConfig?: boolean
): string {
  const categoriesInfo = POST_CATEGORIES.map(
    (c) => `${c.id}: ${c.name} - ${c.description}`
  ).join('\n')

  const daysInfo = dayPlans
    .map((d) => {
      const cat = POST_CATEGORIES.find((c) => c.id === d.post_category)
      return `- ${d.day_name}: ${cat?.name || d.post_category} (${d.content_types.join(', ')}) at ${d.best_time}`
    })
    .join('\n')

  const recentPostsContext = context.recentPosts?.length
    ? `\n\nRecent Instagram Posts (for style reference):\n${context.recentPosts.slice(0, 5).join('\n---\n')}`
    : ''

  return `You are a social media marketing expert creating a 7-day content campaign.

## Brand Context
- Brand Name: ${context.brand}
- Industry: ${context.industry}
- Website: ${context.website}
${context.biography ? `- Bio: ${context.biography}` : ''}
${recentPostsContext}

## Post Categories Available
${categoriesInfo}

## Campaign Requirements
${existingTheme ? `Weekly Theme (provided): ${existingTheme}` : 'Generate a catchy, engaging weekly theme for this brand.'}

## Content Plan for Each Day
${daysInfo}

## Your Task
Create engaging social media content for each day based on their assigned post category:

1. ${existingTheme ? 'Use the provided weekly theme' : 'Create a catchy weekly theme that ties all content together'}
2. For each day, write content that matches the POST CATEGORY assigned:
   - A compelling caption (150-300 chars) with relevant emojis and 3-5 hashtags
   - A detailed image prompt for AI image generation that matches the brand aesthetic
3. The caption style must match the category (e.g., "The Meme" should be humorous, "The Problem Solver" should be educational)
4. Make each day's content unique but cohesive with the weekly theme

IMPORTANT:
- Captions should be platform-ready (Instagram style)
- Image prompts should be detailed and specific for AI generation
- Include appropriate hashtags as part of the caption
- Keep the tone consistent with both the brand's industry AND the post category
`
}

/**
 * Create default day plans with reasonable defaults
 */
export function createDefaultDayPlans(): DayPlan[] {
  return DAY_NAMES.map((name, index) => ({
    day_index: index,
    day_name: name,
    content_types: index === 4 || index === 6 ? ['Reel'] : ['Photo'],
    post_category: DEFAULT_CATEGORIES[index],
    best_time: index < 5 ? '09:00' : '11:00',
  }))
}
