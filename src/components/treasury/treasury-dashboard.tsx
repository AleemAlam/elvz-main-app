'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

// Serialized types (Timestamps converted to ISO strings)
type SerializedCompany = {
  id: string
  brand: string
  website: string
  industry: string
  region: string
  social: Array<{ name: string; profileUsername: string; url: string }>
  user_id: string
  created_at: string
  updated_at: string
}

type SerializedCompetitor = {
  id: string
  company_id: string
  user_id: string
  name: string
  websiteUrl?: string
  description?: string
  strengths?: string
  weaknesses?: string
  threatLevel?: string
  created_at: string
  updated_at: string
}

type SerializedCompetitiveAnalysis = {
  id: string
  company_id: string
  user_id: string
  marketOverview: string
  opportunities?: string
  threats?: string
  positioning?: string
  created_at: string
  updated_at: string
}

type SerializedDocument = {
  id: string
  company_id: string
  user_id: string
  raw_data_cloud_id?: string
  document_cloud_id?: string
  isDeleted: boolean
  history: string[]
  created_at: string
  updated_at: string
}

type SerializedInstagramProfile = {
  id: string
  company_id: string
  user_id: string
  username: string
  fullName?: string
  biography?: string
  profilePicUrl?: string
  storedProfilePicUrl?: string
  followersCount?: number
  followsCount?: number
  postsCount?: number
  verified?: boolean
  created_at: string
  updated_at: string
}

type SerializedInstagramPost = {
  id: string
  profile_id: string
  company_id: string
  user_id: string
  postId: string
  type: string
  caption?: string
  url: string
  displayUrl?: string
  storedMediaUrl?: string
  likesCount?: number
  commentsCount?: number
  created_at: string
}

type TreasuryDashboardProps = {
  company: SerializedCompany
  competitors: SerializedCompetitor[]
  competitiveAnalysis: SerializedCompetitiveAnalysis | null
  documents: SerializedDocument[]
  instagramProfile: SerializedInstagramProfile | null
  instagramPosts: SerializedInstagramPost[]
}

/**
 * Treasury Dashboard - Complete company management
 */
export function TreasuryDashboard({
  company,
  competitors,
  competitiveAnalysis,
  documents,
  instagramProfile,
  instagramPosts,
}: TreasuryDashboardProps) {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'documents' | 'social' | 'competitors'
  >('overview')

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'documents', label: 'Documents', icon: '📄' },
    { id: 'social', label: 'Social Media', icon: '📱' },
    { id: 'competitors', label: 'Competitors', icon: '🏆' },
  ] as const

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {company.brand}
          </h1>
          <p className="mt-1 text-zinc-400">
            {company.industry} • {company.region || 'Global'}
          </p>
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-400 hover:underline"
          >
            {company.website}
          </a>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/home">← Back to Home</Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Documents</CardDescription>
            <CardTitle className="text-3xl">{documents.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Competitors</CardDescription>
            <CardTitle className="text-3xl">{competitors.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Instagram Followers</CardDescription>
            <CardTitle className="text-3xl">
              {instagramProfile?.followersCount?.toLocaleString() || '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Instagram Posts</CardDescription>
            <CardTitle className="text-3xl">{instagramPosts.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-border">
        <nav className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <OverviewTab
          company={company}
          competitiveAnalysis={competitiveAnalysis}
        />
      )}

      {activeTab === 'documents' && (
        <DocumentsTab documents={documents} companyId={company.id} />
      )}

      {activeTab === 'social' && (
        <SocialTab
          instagramProfile={instagramProfile}
          instagramPosts={instagramPosts}
          companyId={company.id}
        />
      )}

      {activeTab === 'competitors' && (
        <CompetitorsTab competitors={competitors} companyId={company.id} />
      )}
    </div>
  )
}

// ============================================================================
// Overview Tab
// ============================================================================

function OverviewTab({
  company,
  competitiveAnalysis,
}: {
  company: SerializedCompany
  competitiveAnalysis: SerializedCompetitiveAnalysis | null
}) {
  return (
    <div className="space-y-6">
      {/* Company Info */}
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Name</dt>
              <dd className="font-medium">{company.brand}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Website</dt>
              <dd>
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  {company.website}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Industry</dt>
              <dd className="font-medium">{company.industry}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Region</dt>
              <dd className="font-medium">{company.region || 'Global'}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Market Analysis */}
      {competitiveAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>Market Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">
                Market Overview
              </h4>
              <p>{competitiveAnalysis.marketOverview}</p>
            </div>

            {competitiveAnalysis.opportunities && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="rounded-lg bg-blue-900/20 p-3">
                  <h5 className="text-sm font-medium text-blue-400">
                    Opportunities
                  </h5>
                  <p className="text-sm mt-1">
                    {competitiveAnalysis.opportunities}
                  </p>
                </div>
                <div className="rounded-lg bg-orange-900/20 p-3">
                  <h5 className="text-sm font-medium text-orange-400">
                    Threats
                  </h5>
                  <p className="text-sm mt-1">{competitiveAnalysis.threats}</p>
                </div>
              </div>
            )}

            {competitiveAnalysis.positioning && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">
                  Positioning
                </h4>
                <p>{competitiveAnalysis.positioning}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================================================================
// Documents Tab
// ============================================================================

function DocumentsTab({
  documents,
  companyId: _companyId,
}: {
  documents: SerializedDocument[]
  companyId: string
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Documents</h3>
        <Button variant="outline" size="sm">
          + Add Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No documents yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {documents.map((doc) => (
            <Card key={doc.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Company Document</CardTitle>
                  <div className="flex gap-2">
                    {doc.document_cloud_id && (
                      <span className="text-sm text-muted-foreground">
                        Report available
                      </span>
                    )}
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {doc.raw_data_cloud_id && (
                  <p>Raw data: {doc.raw_data_cloud_id}</p>
                )}
                {doc.document_cloud_id && (
                  <p>Document: {doc.document_cloud_id}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Social Tab
// ============================================================================

function SocialTab({
  instagramProfile,
  instagramPosts,
  companyId: _companyId,
}: {
  instagramProfile: SerializedInstagramProfile | null
  instagramPosts: SerializedInstagramPost[]
  companyId: string
}) {
  return (
    <div className="space-y-6">
      {/* Instagram Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <span className="text-pink-500">📸</span> Instagram
            </CardTitle>
            <Button variant="outline" size="sm">
              + Add Social Link
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {instagramProfile ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {(instagramProfile.storedProfilePicUrl ||
                  instagramProfile.profilePicUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={
                      instagramProfile.storedProfilePicUrl ||
                      instagramProfile.profilePicUrl
                    }
                    alt={instagramProfile.username}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                )}
                <div>
                  <h4 className="font-medium">@{instagramProfile.username}</h4>
                  <p className="text-sm text-muted-foreground">
                    {instagramProfile.fullName}
                  </p>
                  <div className="flex gap-4 mt-1 text-sm">
                    <span>
                      {instagramProfile.followersCount?.toLocaleString()}{' '}
                      followers
                    </span>
                    <span>
                      {instagramProfile.followsCount?.toLocaleString()}{' '}
                      following
                    </span>
                    <span>
                      {instagramProfile.postsCount?.toLocaleString()} posts
                    </span>
                  </div>
                </div>
              </div>

              {instagramProfile.biography && (
                <p className="text-sm">{instagramProfile.biography}</p>
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              No Instagram profile connected
            </p>
          )}
        </CardContent>
      </Card>

      {/* Instagram Posts */}
      {instagramPosts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Recent Posts ({instagramPosts.length})
            </h3>
            <Button variant="outline" size="sm">
              Fetch More Posts
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {instagramPosts.slice(0, 9).map((post) => {
              // Build Instagram post URL from shortCode if available
              const postUrl =
                post.url ||
                (post.postId
                  ? `https://www.instagram.com/p/${post.postId}/`
                  : '#')
              const postTypeIcon =
                post.type === 'Video'
                  ? '🎬'
                  : post.type === 'Carousel'
                    ? '📸'
                    : '🖼️'
              // Use stored URL (permanent) or fallback to displayUrl (may expire)
              const imageUrl = post.storedMediaUrl || post.displayUrl

              return (
                <a
                  key={post.id}
                  href={postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aspect-square rounded-lg bg-muted overflow-hidden hover:opacity-80 transition-opacity relative group"
                >
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={post.caption?.slice(0, 50) || 'Instagram post'}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        // If image fails to load, hide it and show fallback
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.nextElementSibling?.classList.remove(
                          'hidden'
                        )
                      }}
                    />
                  ) : null}
                  {/* Fallback placeholder */}
                  <div
                    className={`${imageUrl ? 'hidden' : ''} h-full w-full flex flex-col items-center justify-center text-muted-foreground bg-zinc-800 absolute inset-0`}
                  >
                    <span className="text-3xl">{postTypeIcon}</span>
                    <span className="text-xs mt-1 opacity-60">
                      {post.likesCount?.toLocaleString() || 0} ❤️
                    </span>
                  </div>
                  {/* Overlay with caption preview on hover */}
                  {post.caption && (
                    <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
                      <p className="text-xs text-white line-clamp-3">
                        {post.caption}
                      </p>
                    </div>
                  )}
                  {/* Type badge */}
                  {post.type !== 'Image' && (
                    <div className="absolute top-1 right-1 bg-black/60 rounded px-1 text-xs">
                      {post.type === 'Video' ? '▶️' : '📱'}
                    </div>
                  )}
                </a>
              )
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            💡 Click on a post to view it on Instagram
          </p>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// Competitors Tab
// ============================================================================

function CompetitorsTab({
  competitors,
  companyId: _companyId,
}: {
  competitors: SerializedCompetitor[]
  companyId: string
}) {
  const getThreatColor = (level?: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-500/20 text-red-400'
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'low':
        return 'bg-green-500/20 text-green-400'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Competitors ({competitors.length})
        </h3>
        <Button variant="outline" size="sm">
          + Add Competitor
        </Button>
      </div>

      {competitors.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No competitors added yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {competitors.map((competitor) => (
            <Card key={competitor.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">
                      {competitor.name}
                    </CardTitle>
                    {competitor.websiteUrl && (
                      <a
                        href={competitor.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:underline"
                      >
                        {competitor.websiteUrl}
                      </a>
                    )}
                  </div>
                  {competitor.threatLevel && (
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${getThreatColor(competitor.threatLevel)}`}
                    >
                      {competitor.threatLevel}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {competitor.description || 'No description'}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
