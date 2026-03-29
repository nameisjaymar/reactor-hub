import { notFound } from "next/navigation"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { VideoCard } from "@/components/videos/video-card"
import { CreatorCard } from "@/components/creators/creator-card"
import { EmptyState } from "@/components/shared/empty-state"
import { getCategoryBySlug } from "@/lib/data"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"

interface Props {
  params: Promise<{ category: string }>
  searchParams: Promise<{ genre?: string; type?: string; page?: string }>
}

export default async function CategoryDetailPage({ params, searchParams }: Props) {
  const { category: categorySlug } = await params
  const sp = await searchParams
  const genre = sp.genre || ""
  const type = sp.type || "videos"
  const page = Math.max(1, parseInt(sp.page || "1"))
  const limit = 24

  const category = await getCategoryBySlug(categorySlug)
  if (!category) notFound()

  const categoryName = category.name
  const genreOptions = category.genres.map((g) => g.name)

  const videoWhere = {
    category: categoryName,
    isPublic: true,
    creator: { isVerified: true },
    ...(genre ? { genre } : {}),
  }

  const videos = type === "videos" ? await prisma.video.findMany({
    where: videoWhere,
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
    where: { isVerified: true, videos: { some: { category: categoryName } } },
    include: { tags: true, _count: { select: { videos: true } } },
    orderBy: { displayName: "asc" },
    skip: (page - 1) * limit,
    take: limit,
  }) : []

  const [videoTotal, creatorTotal] = await Promise.all([
    prisma.video.count({ where: videoWhere }),
    prisma.creator.count({ where: { videos: { some: { category: categoryName } } } }),
  ])

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">{categoryName}</h1>
      <p className="text-muted-foreground mb-6">{videoTotal} videos · {creatorTotal} creators</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {[{ value: "videos", label: `Videos (${videoTotal})` }, { value: "creators", label: `Creators (${creatorTotal})` }].map((t) => (
          <Link key={t.value} href={`/category/${categorySlug}?type=${t.value}${genre ? `&genre=${genre}` : ""}`}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${type === t.value ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"}`}>
            {t.label}
          </Link>
        ))}
        {genreOptions.length > 0 && (
          <div className="ml-auto flex flex-wrap gap-1">
            <Link href={`/category/${categorySlug}?type=${type}`}
              className={`px-2.5 py-1 text-xs rounded-md transition-colors ${!genre ? "bg-secondary" : "hover:bg-muted"}`}>
              All
            </Link>
            {genreOptions.map((g) => (
              <Link key={g} href={`/category/${categorySlug}?type=${type}&genre=${g}`}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors ${genre === g ? "bg-secondary" : "hover:bg-muted"}`}>
                {g}
              </Link>
            ))}
          </div>
        )}
      </div>

      {type === "videos" && (
        videos.length === 0 ? <EmptyState title="No videos in this category" /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v as Video & { creator: Pick<Creator, "displayName" | "slug" | "avatar">; platforms: VideoPlatform[]; tags: Tag[] }} />
          ))}
        </div>
      )}

      {type === "creators" && (
        creators.length === 0 ? <EmptyState title="No creators in this category" /> :
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {creators.map((c) => (
            <CreatorCard key={c.id} creator={c as Creator & { tags: Tag[]; _count: { videos: number } }} />
          ))}
        </div>
      )}
    </div>
  )
}
