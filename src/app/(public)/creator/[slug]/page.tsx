import { notFound } from "next/navigation"
import Image from "next/image"
import { BadgeCheck, Globe, Link2, Play, VideoIcon } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { TagBadge } from "@/components/shared/tag-badge"
import { CreatorVideos } from "@/components/creators/creator-videos"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"

interface Props {
  params: Promise<{ slug: string }>
}

function PlatformLink({ href, label, icon: Icon }: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted transition-colors">
      <Icon className="h-4 w-4" />
      {label}
    </a>
  )
}

export default async function CreatorProfilePage({ params }: Props) {
  const { slug } = await params

  const creator = await prisma.creator.findUnique({
    where: { slug },
    include: { tags: true, _count: { select: { videos: true } } },
  })
  if (!creator || !creator.isVerified) notFound()

  // Get this creator's video categories and tags for filters
  const [videoCategories, videoTags, initialVideos, videoTotal] = await Promise.all([
    prisma.video.findMany({
      where: { creatorId: creator.id, isPublic: true, category: { not: null } },
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.tag.findMany({
      where: { videos: { some: { creatorId: creator.id, isPublic: true } } },
      include: { _count: { select: { videos: true } } },
      orderBy: { videos: { _count: "desc" } },
      take: 15,
    }),
    prisma.video.findMany({
      where: { creatorId: creator.id, isPublic: true },
      orderBy: { publishedAt: "desc" },
      take: 24,
      include: { platforms: true, tags: true },
    }),
    prisma.video.count({ where: { creatorId: creator.id, isPublic: true } }),
  ])

  const uniqueCategories = videoCategories
    .map((v) => v.category)
    .filter((c): c is string => !!c)

  const tagsForClient = videoTags.map((t) => ({ id: t.id, name: t.name, image: t.image }))

  return (
    <div className="flex flex-col">
      {/* Banner */}
      <div className="relative h-48 sm:h-64 md:h-72 bg-gradient-to-br from-primary/20 to-primary/5 overflow-hidden">
        {creator.banner && (
          <Image src={creator.banner} alt="" fill className="object-cover object-center" priority sizes="100vw" />
        )}
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        {/* Profile header */}
        <div className="relative -mt-14 mb-6 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="relative w-28 h-28 rounded-full border-4 border-background bg-muted overflow-hidden shrink-0 shadow-md">
            {creator.avatar ? (
              <Image src={creator.avatar} alt={creator.displayName} fill className="object-cover" sizes="112px" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
                {creator.displayName[0]}
              </div>
            )}
          </div>
          <div className="flex-1 pt-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold">{creator.displayName}</h1>
              {creator.isVerified && <BadgeCheck className="h-5 w-5 text-primary" />}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap mt-1">
              <span>{creator._count.videos} videos</span>
              {creator.subscriberCount && <span>{(creator.subscriberCount / 1000).toFixed(0)}K subscribers</span>}
              {creator.country && <span>{creator.country}</span>}
              {creator.language && <span>{creator.language}</span>}
            </div>
          </div>
        </div>

        {/* Bio */}
        {creator.bio && (
          <p className="text-muted-foreground mb-4 max-w-2xl">{creator.bio}</p>
        )}

        {/* Creator Tags */}
        {creator.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {creator.tags.map((t) => <TagBadge key={t.id} name={t.name} />)}
          </div>
        )}

        {/* Platform links */}
        <div className="flex flex-wrap gap-2 mb-8">
          {creator.youtubeUrl && <PlatformLink href={creator.youtubeUrl} label="YouTube" icon={Play} />}
          {creator.twitchUrl && <PlatformLink href={creator.twitchUrl} label="Twitch" icon={VideoIcon} />}
          {creator.twitterUrl && <PlatformLink href={creator.twitterUrl} label="Twitter/X" icon={Link2} />}
          {creator.instagramUrl && <PlatformLink href={creator.instagramUrl} label="Instagram" icon={Link2} />}
          {creator.websiteUrl && <PlatformLink href={creator.websiteUrl} label="Website" icon={Globe} />}
          {creator.patreonUrl && (
            <a href={creator.patreonUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted transition-colors">
              Patreon
            </a>
          )}
          {creator.rumbleUrl && (
            <a href={creator.rumbleUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted transition-colors">
              Rumble
            </a>
          )}
        </div>

        {/* Videos Section — Client Component */}
        <CreatorVideos
          slug={slug}
          categories={uniqueCategories}
          tags={tagsForClient}
          initialVideos={initialVideos as (Video & { platforms: VideoPlatform[]; tags: Tag[] })[]}
          initialTotal={videoTotal}
        />
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const creator = await prisma.creator.findUnique({ where: { slug }, select: { displayName: true, bio: true } })
  if (!creator) return {}
  return {
    title: creator.displayName,
    description: creator.bio || `Watch ${creator.displayName}'s reactions on ReactorHub`,
  }
}
