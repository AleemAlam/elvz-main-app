/**
 * Fetch HTML metadata from a URL
 */
export async function fetchHTMLMeta(url: string) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  const html = await res.text()
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1]?.trim()
  const desc =
    html.match(
      /<meta\s+name=["']description["']\s+content=["']([^"']+)/i
    )?.[1] ||
    html.match(
      /<meta\s+property=["']og:description["']\s+content=["']([^"']+)/i
    )?.[1]
  return { title, description: desc?.trim() }
}

/**
 * Strip HTML tags and clean up text content
 */
function stripHtml(html: string): string {
  return (
    html
      // Remove script and style tags with content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, '')
      // Remove HTML tags
      .replace(/<[^>]+>/g, ' ')
      // Decode HTML entities
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      // Clean up whitespace
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/**
 * Scrape text content from a webpage
 */
export async function scrapeWebpage(url: string): Promise<{
  url: string
  title: string
  content: string
  success: boolean
  error?: string
}> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000) // 15 second timeout

    const res = await fetch(url, {
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'accept-language': 'en-US,en;q=0.5',
      },
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!res.ok) {
      return {
        url,
        title: '',
        content: '',
        success: false,
        error: `HTTP ${res.status}`,
      }
    }

    const html = await res.text()
    const title = html.match(/<title>(.*?)<\/title>/i)?.[1]?.trim() || ''

    // Extract main content areas
    let content = ''

    // Try to get content from main content areas
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)
    const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i)
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)

    if (mainMatch) {
      content = stripHtml(mainMatch[1])
    } else if (articleMatch) {
      content = stripHtml(articleMatch[1])
    } else if (bodyMatch) {
      content = stripHtml(bodyMatch[1])
    } else {
      content = stripHtml(html)
    }

    // Limit content length to avoid token limits
    const maxLength = 15000
    if (content.length > maxLength) {
      content = content.substring(0, maxLength) + '...'
    }

    return { url, title, content, success: true }
  } catch (error) {
    return {
      url,
      title: '',
      content: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Scrape multiple pages from a website
 */
export async function scrapeWebsitePages(
  baseUrl: string
): Promise<Array<{ url: string; title: string; content: string }>> {
  // Normalize base URL
  const url = new URL(baseUrl)
  const baseUrlNormalized = `${url.protocol}//${url.host}`

  // Common pages to scrape for company information
  const pagePaths = [
    '/',
    '/about',
    '/about-us',
    '/about-me',
    '/our-story',
    '/company',
    '/mission',
    '/services',
    '/products',
    '/what-we-do',
    '/pricing',
    '/contact',
    '/team',
  ]

  const results: Array<{ url: string; title: string; content: string }> = []

  // Scrape pages in parallel with limit
  const scrapePromises = pagePaths.map((path) =>
    scrapeWebpage(`${baseUrlNormalized}${path}`)
  )

  const scrapeResults = await Promise.allSettled(scrapePromises)

  for (const result of scrapeResults) {
    if (
      result.status === 'fulfilled' &&
      result.value.success &&
      result.value.content.length > 100
    ) {
      results.push({
        url: result.value.url,
        title: result.value.title,
        content: result.value.content,
      })
    }
  }

  return results
}
