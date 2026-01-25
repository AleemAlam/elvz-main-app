'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  MessageSquare,
  Loader2,
  Save,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

type WelcomeMessageConfig = {
  id: string
  enabled: boolean
  message_template: string
  messages_sent_count: number
  last_check_at: string | null
}

type WelcomeMessageSettingsProps = {
  connectionId: string
  username: string
}

/**
 * Component for managing welcome message settings for an Instagram connection
 */
export function WelcomeMessageSettings({
  connectionId,
  username,
}: WelcomeMessageSettingsProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [config, setConfig] = useState<WelcomeMessageConfig | null>(null)
  const [messageTemplate, setMessageTemplate] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // Fetch config when expanded
  const fetchConfig = useCallback(async () => {
    if (!isExpanded || config) return

    setIsLoading(true)
    try {
      const res = await fetch(
        `/api/instagram/welcome-message?connectionId=${connectionId}`
      )
      if (res.ok) {
        const data = await res.json()
        setConfig(data.config)
        setMessageTemplate(data.config.message_template)
        setEnabled(data.config.enabled)
      }
    } catch (error) {
      console.error('Failed to fetch welcome config:', error)
    } finally {
      setIsLoading(false)
    }
  }, [connectionId, isExpanded, config])

  useEffect(() => {
    fetchConfig()
  }, [fetchConfig])

  // Track changes
  useEffect(() => {
    if (!config) return
    const changed =
      messageTemplate !== config.message_template || enabled !== config.enabled
    setHasChanges(changed)
  }, [messageTemplate, enabled, config])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/instagram/welcome-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connectionId,
          enabled,
          messageTemplate,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setConfig(data.config)
        setHasChanges(false)
      }
    } catch (error) {
      console.error('Failed to save welcome config:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggle = async (newEnabled: boolean) => {
    setEnabled(newEnabled)
    // Auto-save toggle changes
    setIsSaving(true)
    try {
      const res = await fetch('/api/instagram/welcome-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          connectionId,
          enabled: newEnabled,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setConfig(data.config)
      }
    } catch (error) {
      console.error('Failed to toggle welcome messages:', error)
      setEnabled(!newEnabled) // Revert on error
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mt-2 rounded-lg border border-zinc-800 bg-zinc-900/50">
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between p-3 text-left hover:bg-zinc-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-purple-400" />
          <span className="text-sm font-medium text-zinc-300">
            Auto-Reply Messages
          </span>
          {config && (
            <span
              className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                enabled
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-zinc-700 text-zinc-400'
              }`}
            >
              {enabled ? 'On' : 'Off'}
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-zinc-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        )}
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="border-t border-zinc-800 p-4 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
            </div>
          ) : (
            <>
              {/* Enable toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <Label
                    htmlFor={`welcome-toggle-${connectionId}`}
                    className="text-sm text-zinc-300"
                  >
                    Auto-reply to first messages
                  </Label>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Send a welcome when someone DMs @{username} for the first
                    time
                  </p>
                </div>
                <Switch
                  id={`welcome-toggle-${connectionId}`}
                  checked={enabled}
                  onCheckedChange={handleToggle}
                  disabled={isSaving}
                />
              </div>

              {/* Message template */}
              <div className="space-y-2">
                <Label
                  htmlFor={`welcome-message-${connectionId}`}
                  className="text-sm text-zinc-300"
                >
                  Welcome Message
                </Label>
                <Textarea
                  id={`welcome-message-${connectionId}`}
                  value={messageTemplate}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setMessageTemplate(e.target.value)
                  }
                  placeholder="Hey! Thanks for reaching out..."
                  className="min-h-[100px] bg-zinc-800 border-zinc-700 text-zinc-200 placeholder:text-zinc-500"
                />
                <p className="text-xs text-zinc-500">
                  Use{' '}
                  <code className="bg-zinc-800 px-1 rounded">
                    {'{{username}}'}
                  </code>{' '}
                  to personalize with their username
                </p>
              </div>

              {/* Stats */}
              {config && config.messages_sent_count > 0 && (
                <p className="text-xs text-zinc-500">
                  📊 {config.messages_sent_count} welcome messages sent
                </p>
              )}

              {/* Save button */}
              {hasChanges && (
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  size="sm"
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
