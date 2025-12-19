import { NextResponse } from 'next/server'

/**
 * Health check endpoint
 * Returns the current status of the API
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  })
}
