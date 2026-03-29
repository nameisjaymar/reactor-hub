import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Calendar, Clock, Eye, ExternalLink, Lock } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { VideoCard } from "@/components/videos/video-card"
import { TagBadge } from "@/components/shared/tag-badge"
import { PLATFORM_CONFIG, type PlatformKey } from "@/lib/constants"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"

interface Props {
  params: Promise<{ id: string }>
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}

export default async function VideoDetailPage({ params }: Props) {
  const { id } = await params
  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      creator: { include: { tags: true, _count: { select: { videos: true } } } },
      platforms: true,
      tags: true,
    },
  })
  if (!video || !video.creator.isVerified) notFound()

  // Related videos
  const related = await prisma.video.findMany({
    where: {
      id: { not: id },
      isPublic: true,
      creator: { isVerified: true },
      OR: [
        ...(video.originalTitle ? [{ originalTitle: { equals: video.originalTitle, mode: "insensitive" as const } }] : []),
        ...(video.originalArtist ? [{ originalArtist: { equals: video.originalArtist, mode: "insensitive" as const } }] : []),
        { category: video.category || undefined },
      ],
    },
    take: 6,
    include: {
      creator: { select: { id: true, displayName: true, slug: true, avatar: true } },
      platforms: true,
      tags: true,
    },
    orderBy: { viewCount: "desc" },
  })

  const youtubeId = video.thumbnailUrl?.match(/vi\/([^/]+)\//)?.[ 1]

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          {/* Thumbnail */}
          <div className="relative aspect-video bg-muted rounded-xl overflow-hidden mb-6">
            {youtubeId ? (
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}`}
                className="w-full h-full"
                allowFullScreen
                title={video.title}
              />
            ) : video.thumbnailUrl ? (
              <Image src={video.thumbnailUrl} alt={video.title} fill className="object-cover" sizes="800px" priority />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                <span className="text-4xl text-primary/30">▶</span>
              </div>
            )}
          </div>

          {/* Title & meta */}
          <h1 className="text-2xl font-bold mb-3">{video.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            {video.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(video.publishedAt).toLocaleDateString()}
              </span>
            )}
            {video.duration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(video.duration)}
              </span>
            )}
            {video.viewCount && (
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {video.viewCount.toLocaleString()} views
              </span>
            )}
          </div>

          {/* Original content */}
          {(video.originalTitle || video.originalArtist) && (
            <div className="bg-card border border-border rounded-lg p-4 mb-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Reacting to</p>
              <p className="font-medium">
                {video.originalArtist && <span className="text-primary">{video.originalArtist}</span>}
                {video.originalArtist && video.originalTitle && " — "}
                {video.originalTitle}
              </p>
              {video.originalUrl && (
                <a href={video.originalUrl} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mt-1">
                  <ExternalLink className="h-3 w-3" /> View original
                </a>
              )}
            </div>
          )}

          {/* Watch on platforms */}
          <div className="mb-6">
            <h3 className="font-semibold mb-3">Watch this reaction</h3>
            <div className="flex flex-wrap gap-2">
              {video.platforms.map((p) => {
                const config = PLATFORM_CONFIG[p.platform as PlatformKey] || PLATFORM_CONFIG.OTHER
                return (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: config.color }}
                  >
                    {p.isPaywalled && <Lock className="h-3.5 w-3.5" />}
                    ▶ Watch on {config.name}
                    {p.label && <span className="text-white/70 text-xs">({p.label})</span>}
                  </a>
                )
              })}
            </div>
          </div>

          {/* Description */}
          {video.description && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">About</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{video.description}</p>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {video.tags.map((tag) => <TagBadge key={tag.id} name={tag.name} />)}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Creator card */}
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Creator</p>
            <Link href={`/creator/${video.creator.slug}`} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <div className="relative w-12 h-12 rounded-full bg-muted overflow-hidden shrink-0">
                {video.creator.avatar ? (
                  <Image src={video.creator.avatar} alt={video.creator.displayName} fill className="object-cover" sizes="48px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-muted-foreground">
                    {video.creator.displayName[0]}
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <p className="font-medium">{video.creator.displayName}</p>
                  {video.creator.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-primary" />}
                </div>
                <p className="text-xs text-muted-foreground">{video.creator._count.videos} videos</p>
              </div>
            </Link>
          </div>

          {/* Related videos */}
          {related.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">More reactions to this</h3>
              <div className="space-y-3">
                {related.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v as Video & { creator: Pick<Creator, "displayName" | "slug" | "avatar">; platforms: VideoPlatform[]; tags: Tag[] }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const video = await prisma.video.findUnique({ where: { id }, select: { title: true, description: true, thumbnailUrl: true } })
  if (!video) return {}
  return {
    title: video.title,
    description: video.description || video.title,
    openGraph: video.thumbnailUrl ? { images: [video.thumbnailUrl] } : undefined,
  }
}
