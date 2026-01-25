import { NextRequest, NextResponse } from 'next/server'
import { sendWelcomeMessage } from '@/services/meta-service'
import {
  getWelcomeConfigByConnectionId,
  hasConversationBeenWelcomed,
  recordWelcomedConversation,
  incrementMessagesSentCount,
} from '@/services/welcome-message-service'
import { getAdminDb } from '@/lib/firebase-admin'

/**
 * Instagram Webhook Endpoint
 *
 * Receives real-time notifications from Instagram for:
 * - Messages (when someone DMs your connected account)
 * - Other subscribed events
 *
 * Setup in Meta App Dashboard:
 * 1. Go to Webhooks > Instagram
 * 2. Add callback URL: https://yourdomain.com/api/webhooks/instagram
 * 3. Add verify token (same as INSTAGRAM_WEBHOOK_VERIFY_TOKEN env var)
 * 4. Subscribe to: messages
 */

// GET - Webhook Verification (required by Meta)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams

  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  const verifyToken = process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN

  if (mode === 'subscribe' && token === verifyToken) {
    console.warn('[Instagram Webhook] Verification successful')
    return new NextResponse(challenge, { status: 200 })
  }

  console.warn('[Instagram Webhook] Verification failed')
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 })
}

// POST - Receive Webhook Events
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.warn(
      '[Instagram Webhook] Received event:',
      JSON.stringify(body, null, 2)
    )

    // Process each entry
    if (body.object === 'instagram' && body.entry) {
      for (const entry of body.entry) {
        await processWebhookEntry(entry)
      }
    }

    // Always return 200 quickly to acknowledge receipt
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    console.error('[Instagram Webhook] Error processing webhook:', error)
    // Still return 200 to prevent Meta from retrying
    return NextResponse.json({ received: true }, { status: 200 })
  }
}

type WebhookEntry = {
  id: string // Instagram User ID that received the message
  time: number
  messaging?: Array<{
    sender: { id: string }
    recipient: { id: string }
    timestamp: number
    message?: {
      mid: string
      text?: string
      attachments?: Array<{ type: string; payload: { url: string } }>
    }
  }>
}

async function processWebhookEntry(entry: WebhookEntry) {
  const instagramUserId = entry.id

  if (!entry.messaging || entry.messaging.length === 0) {
    return
  }

  for (const messagingEvent of entry.messaging) {
    // Skip if this is an echo of our own message
    if (!messagingEvent.message) {
      continue
    }

    const senderId = messagingEvent.sender.id
    const recipientId = messagingEvent.recipient.id

    // Skip if message is from ourselves (echoes)
    if (senderId === instagramUserId) {
      continue
    }

    console.warn(
      `[Instagram Webhook] New message from ${senderId} to ${recipientId}`
    )

    // Find the connection for this Instagram account
    const connection = await findConnectionByInstagramId(instagramUserId)
    if (!connection) {
      console.warn(
        `[Instagram Webhook] No connection found for Instagram ID: ${instagramUserId}`
      )
      continue
    }

    // Check if welcome messages are enabled
    const config = await getWelcomeConfigByConnectionId(connection.id)
    if (!config || !config.enabled) {
      console.warn(
        `[Instagram Webhook] Welcome messages not enabled for connection: ${connection.id}`
      )
      continue
    }

    // Check if we've already welcomed this sender
    const alreadyWelcomed = await hasConversationBeenWelcomed(
      connection.id,
      senderId
    )
    if (alreadyWelcomed) {
      console.warn(`[Instagram Webhook] Already welcomed sender: ${senderId}`)
      continue
    }

    // Send welcome message!
    console.warn(`[Instagram Webhook] Sending welcome to ${senderId}`)

    const result = await sendWelcomeMessage(
      instagramUserId,
      senderId,
      senderId, // We don't have username from webhook, use ID as fallback
      config.message_template,
      connection.page_token
    )

    if (result.success) {
      // Record that we've welcomed this conversation
      await recordWelcomedConversation({
        connection_id: connection.id,
        sender_id: senderId,
        message_id: result.messageId,
      })

      await incrementMessagesSentCount(config.id)
      console.warn(`[Instagram Webhook] ✅ Welcome sent to ${senderId}`)
    } else {
      console.error(
        `[Instagram Webhook] ❌ Failed to send welcome: ${result.error}`
      )
    }
  }
}

/**
 * Find Instagram connection by Instagram User ID
 */
async function findConnectionByInstagramId(instagramUserId: string) {
  const db = getAdminDb()
  const snapshot = await db
    .collection('instagram_connections')
    .where('instagram_user_id', '==', instagramUserId)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as {
    id: string
    user_id: string
    instagram_user_id: string
    instagram_username: string
    page_name: string
    page_token: string
  }
}
