import { notFound } from "next/navigation"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { VideoCard } from "@/components/videos/video-card"
import { CreatorCard } from "@/components/creators/creator-card"
import { EmptyState } from "@/components/shared/empty-state"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"

interface Props {
  params: Promise<{ tagname: string }>
  searchParams: Promise<{ type?: string; page?: string }>
}

export default async function TagDetailPage({ params, searchParams }: Props) {
  const { tagname } = await params
  const sp = await searchParams
  const type = sp.type || "videos"
  const page = Math.max(1, parseInt(sp.page || "1"))
  const limit = 24

  const tag = await prisma.tag.findUnique({ where: { name: tagname } })
  if (!tag) notFound()

  const videos = type === "videos" ? await prisma.video.findMany({
    where: { tags: { some: { name: tagname } }, isPublic: true, creator: { isVerified: true } },
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { publishedAt: "desc" },
    include: {
      creator: { select: { id: true, displayName: true, slug: true, avatar: true } },
      platforms: true,
      tags: true,
    },
  }) : []

  const creators = type === "creators" ? await prisma.creator.findMany({
    where: { isVerified: true, tags: { some: { name: tagname } } },
    skip: (page - 1) * limit,
    take: limit,
    include: { tags: true, _count: { select: { videos: true } } },
  }) : []

  const [videoTotal, creatorTotal] = await Promise.all([
    prisma.video.count({ where: { tags: { some: { name: tagname } }, isPublic: true, creator: { isVerified: true } } }),
    prisma.creator.count({ where: { isVerified: true, tags: { some: { name: tagname } } } }),
  ])

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">#{tagname}</h1>
      <p className="text-muted-foreground mb-6">{videoTotal} videos · {creatorTotal} creators</p>

      <div className="flex gap-2 mb-6">
        {[{ value: "videos", label: `Videos (${videoTotal})` }, { value: "creators", label: `Creators (${creatorTotal})` }].map((t) => (
          <Link key={t.value} href={`/tag/${tagname}?type=${t.value}`}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${type === t.value ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"}`}>
            {t.label}
          </Link>
        ))}
      </div>

      {type === "videos" && (
        videos.length === 0 ? <EmptyState title="No videos with this tag" /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v as Video & { creator: Pick<Creator, "displayName" | "slug" | "avatar">; platforms: VideoPlatform[]; tags: Tag[] }} />
          ))}
        </div>
      )}

      {type === "creators" && (
        creators.length === 0 ? <EmptyState title="No creators with this tag" /> :
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {creators.map((c) => (
            <CreatorCard key={c.id} creator={c as Creator & { tags: Tag[]; _count: { videos: number } }} />
          ))}
        </div>
      )}
    </div>
  )
}
