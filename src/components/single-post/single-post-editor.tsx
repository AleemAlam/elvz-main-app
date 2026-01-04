'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// ============================================================================
// Types
// ============================================================================

type Platform = 'linkedin' | 'facebook' | 'instagram' | 'x' | 'tiktok'

type PlatformContent = {
  linkedin: string
  facebook: string
  instagram: string
  x: string
  tiktok: string
}

type GenerateResponse = {
  success: boolean
  original: string
  platforms: PlatformContent
  image_prompt: string
}

type SinglePostEditorProps = {
  companyId: string
}

// ============================================================================
// Constants
// ============================================================================

const PLATFORMS: { id: Platform; name: string; icon: string; color: string }[] =
  [
    { id: 'linkedin', name: 'LinkedIn', icon: 'in', color: 'bg-blue-700' },
    { id: 'facebook', name: 'Facebook', icon: 'f', color: 'bg-blue-600' },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: '📷',
      color: 'bg-gradient-to-r from-purple-500 to-pink-500',
    },
    { id: 'x', name: 'X (Twitter)', icon: '𝕏', color: 'bg-black' },
    { id: 'tiktok', name: 'TikTok', icon: '♪', color: 'bg-black' },
  ]

const CHAR_LIMITS: Record<Platform, number> = {
  linkedin: 3000,
  facebook: 63206,
  instagram: 2200,
  x: 280,
  tiktok: 2200,
}

// ============================================================================
// API Functions
// ============================================================================

async function generateContent(payload: {
  companyId: string
  originalContent?: string
  imagePromptHint?: string
}): Promise<GenerateResponse> {
  const res = await fetch('/api/social-media/single-post/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to generate content')
  return res.json()
}

// ============================================================================
// Component
// ============================================================================

export function SinglePostEditor({ companyId }: SinglePostEditorProps) {
  // Platform selection state
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<Platform>>(
    new Set(['linkedin', 'facebook', 'instagram'])
  )

  // Content state
  const [originalContent, setOriginalContent] = useState('')
  const [platformContent, setPlatformContent] = useState<PlatformContent>({
    linkedin: '',
    facebook: '',
    instagram: '',
    x: '',
    tiktok: '',
  })

  // Tab state - 'original' or platform id
  const [activeTab, setActiveTab] = useState<'original' | Platform>('original')

  // Image prompt state
  const [imagePrompt, setImagePrompt] = useState('')

  // Generation mutation
  const generateMutation = useMutation({
    mutationFn: generateContent,
    onSuccess: (data) => {
      setPlatformContent(data.platforms)
      setImagePrompt(data.image_prompt)
      // Switch to first selected platform tab
      const firstPlatform = Array.from(selectedPlatforms)[0]
      if (firstPlatform) {
        setActiveTab(firstPlatform)
      }
    },
  })

  // Handlers
  const togglePlatform = (platform: Platform) => {
    const newSet = new Set(selectedPlatforms)
    if (newSet.has(platform)) {
      newSet.delete(platform)
      // If current tab is deselected, switch to original
      if (activeTab === platform) {
        setActiveTab('original')
      }
    } else {
      newSet.add(platform)
    }
    setSelectedPlatforms(newSet)
  }

  const handleGenerate = () => {
    generateMutation.mutate({
      companyId,
      originalContent: originalContent.trim() || undefined,
      imagePromptHint: undefined,
    })
  }

  const handleAISuggestImage = () => {
    generateMutation.mutate({
      companyId,
      originalContent: originalContent.trim() || undefined,
      imagePromptHint: imagePrompt.trim() || undefined,
    })
  }

  const updatePlatformContent = (platform: Platform, content: string) => {
    setPlatformContent((prev) => ({ ...prev, [platform]: content }))
  }

  const getCurrentContent = (): string => {
    if (activeTab === 'original') return originalContent
    return platformContent[activeTab] || ''
  }

  const setCurrentContent = (content: string) => {
    if (activeTab === 'original') {
      setOriginalContent(content)
    } else {
      updatePlatformContent(activeTab, content)
    }
  }

  const getCharLimit = (): number | null => {
    if (activeTab === 'original') return null
    return CHAR_LIMITS[activeTab]
  }

  const selectedPlatformsList = PLATFORMS.filter((p) =>
    selectedPlatforms.has(p.id)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            📝 Single Post Editor
          </h1>
          <p className="text-muted-foreground">
            Create a standalone post for your social media platforms
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          <span className="text-blue-400">1</span> img &nbsp;
          <span className="text-blue-400">0</span> post
        </div>
      </div>

      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardContent className="p-6 space-y-6">
          {/* Target Platforms */}
          <div>
            <p className="text-sm font-medium text-white mb-3">
              Target Platforms
            </p>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((platform) => {
                const isSelected = selectedPlatforms.has(platform.id)
                const isComingSoon =
                  platform.id === 'x' || platform.id === 'tiktok'
                return (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    disabled={isComingSoon}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all
                      ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20 text-white'
                          : 'border-zinc-700 bg-zinc-800 text-muted-foreground'
                      }
                      ${isComingSoon ? 'opacity-50 cursor-not-allowed' : 'hover:border-purple-400'}
                    `}
                  >
                    {isSelected && <span className="text-purple-400">✓</span>}
                    <span>{platform.icon}</span>
                    <span>{platform.name}</span>
                    {isComingSoon && (
                      <span className="text-xs bg-yellow-500/20 text-yellow-400 px-1 rounded">
                        Coming Soon
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-zinc-700">
            <div className="flex gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('original')}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'original'
                    ? 'border-purple-500 text-white'
                    : 'border-transparent text-muted-foreground hover:text-white'
                }`}
              >
                ✨ Original
              </button>
              {selectedPlatformsList.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => setActiveTab(platform.id)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-1 ${
                    activeTab === platform.id
                      ? 'border-purple-500 text-white'
                      : 'border-transparent text-muted-foreground hover:text-white'
                  }`}
                >
                  <span>{platform.icon}</span>
                  <span>{platform.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content Area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-white">
                {activeTab === 'original'
                  ? 'Your Content Idea'
                  : `${PLATFORMS.find((p) => p.id === activeTab)?.name} Content`}
              </p>
              {getCharLimit() && (
                <span className="text-xs text-muted-foreground">
                  {getCurrentContent().length} / {getCharLimit()} characters
                </span>
              )}
            </div>
            <textarea
              value={getCurrentContent()}
              onChange={(e) => setCurrentContent(e.target.value)}
              placeholder={
                activeTab === 'original'
                  ? "Enter your original content idea here... We'll optimize it for each platform."
                  : `Optimized content for ${PLATFORMS.find((p) => p.id === activeTab)?.name}...`
              }
              className="w-full min-h-[200px] rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm resize-y"
            />
            {!getCurrentContent() && activeTab !== 'original' && (
              <p className="text-xs text-muted-foreground mt-1 italic">
                Click Generate AI Content to create content
              </p>
            )}
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {generateMutation.isPending ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Generating...
              </>
            ) : (
              '✨ Generate AI Content'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Image Generation */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Image Generation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder="Enter prompt for AI image generation..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm"
            />
            <Button
              variant="outline"
              onClick={handleAISuggestImage}
              disabled={generateMutation.isPending}
            >
              🔄 AI Suggest
            </Button>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <button className="hover:text-white transition-colors">
              ⬆️ Upload image instead
            </button>
            <button className="hover:text-white transition-colors">
              🎬 Upload video instead
            </button>
          </div>
          <div className="flex justify-end">
            <Button className="bg-purple-600 hover:bg-purple-700" disabled>
              🖼️ Generate Image
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-right">
            This will consume 1 image credit
          </p>
        </CardContent>
      </Card>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
        <Button variant="outline">💾 Save</Button>
        <Button variant="outline">📅 Schedule to LinkedIn ▾</Button>
        <Button className="bg-purple-600 hover:bg-purple-700">
          ⚡ Post Now to All Selected ▾
        </Button>
      </div>
    </div>
  )
}
