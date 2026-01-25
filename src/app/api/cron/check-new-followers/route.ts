import { NextRequest, NextResponse } from 'next/server'
import { getInstagramConnectionById } from '@/services/instagram-service'
import {
  fetchInstagramFollowers,
  sendWelcomeMessage,
} from '@/services/meta-service'
import {
  getEnabledWelcomeConfigs,
  getWelcomedFollowerIds,
  recordWelcomedFollower,
  updateWelcomeConfig,
  incrementMessagesSentCount,
} from '@/services/welcome-message-service'

// Maximum followers to process per run to avoid timeouts
const MAX_NEW_FOLLOWERS_PER_RUN = 50

/**
 * Cron job endpoint to check for new followers and send welcome messages
 *
 * This should be triggered every hour via Vercel Cron or similar service.
 * Add this to vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/check-new-followers",
 *     "schedule": "0 * * * *"
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  // Allow access if no secret is set (development) or if secret matches
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    console.warn('[Check New Followers] Unauthorized cron access attempt')
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  console.warn('[Check New Followers] Starting cron job...')

  try {
    // Get all enabled welcome configs
    const configs = await getEnabledWelcomeConfigs()
    console.warn(
      `[Check New Followers] Found ${configs.length} enabled configs`
    )

    if (configs.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No enabled welcome configs',
        processed: 0,
      })
    }

    const results: Array<{
      connectionId: string
      newFollowers: number
      messagesSent: number
      errors: number
    }> = []

    // Process each config
    for (const config of configs) {
      console.warn(
        `[Check New Followers] Processing connection: ${config.connection_id}`
      )

      try {
        // Get the Instagram connection details
        const connection = await getInstagramConnectionById(
          config.connection_id
        )
        if (!connection) {
          console.warn(
            `[Check New Followers] Connection not found: ${config.connection_id}`
          )
          continue
        }

        // Fetch current followers from Instagram
        const { followers } = await fetchInstagramFollowers(
          config.instagram_user_id,
          connection.page_token, // Use page token for API calls
          100
        )

        // Get already welcomed follower IDs
        const welcomedIds = await getWelcomedFollowerIds(config.connection_id)

        // Find new followers (not yet welcomed)
        const newFollowers = followers
          .filter((f) => !welcomedIds.has(f.id))
          .slice(0, MAX_NEW_FOLLOWERS_PER_RUN)

        console.warn(
          `[Check New Followers] Found ${newFollowers.length} new followers for @${connection.instagram_username}`
        )

        let messagesSent = 0
        let errors = 0

        // Send welcome messages to new followers
        for (const follower of newFollowers) {
          const result = await sendWelcomeMessage(
            config.instagram_user_id,
            follower.id,
            follower.username,
            config.message_template,
            connection.page_token
          )

          if (result.success) {
            // Record that we've welcomed this follower
            await recordWelcomedFollower({
              connection_id: config.connection_id,
              follower_id: follower.id,
              follower_username: follower.username,
              message_id: result.messageId,
            })
            messagesSent++
          } else {
            errors++
          }

          // Small delay between messages to avoid rate limiting
          await new Promise((resolve) => setTimeout(resolve, 100))
        }

        // Update config with last check time and increment count
        await updateWelcomeConfig(config.id, {
          last_check_at: new Date(),
        })

        if (messagesSent > 0) {
          await incrementMessagesSentCount(config.id, messagesSent)
        }

        results.push({
          connectionId: config.connection_id,
          newFollowers: newFollowers.length,
          messagesSent,
          errors,
        })
      } catch (error) {
        console.error(
          `[Check New Followers] Error processing ${config.connection_id}:`,
          error
        )
        results.push({
          connectionId: config.connection_id,
          newFollowers: 0,
          messagesSent: 0,
          errors: 1,
        })
      }
    }

    const totalSent = results.reduce((sum, r) => sum + r.messagesSent, 0)
    const totalErrors = results.reduce((sum, r) => sum + r.errors, 0)

    console.warn(
      `[Check New Followers] Cron completed. Sent: ${totalSent}, Errors: ${totalErrors}`
    )

    return NextResponse.json({
      success: true,
      processed: configs.length,
      totalMessagesSent: totalSent,
      totalErrors,
      results,
    })
  } catch (error) {
    console.error('[Check New Followers] Cron job failed:', error)
    return NextResponse.json(
      { success: false, error: 'Cron job failed' },
      { status: 500 }
    )
  }
}

// Also support POST for manual triggering
export async function POST(request: NextRequest) {
  return GET(request)
}
