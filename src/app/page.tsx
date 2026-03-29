import Link from "next/link"
import { Search, Tv2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { CreatorCard } from "@/components/creators/creator-card"
import { VideoCard } from "@/components/videos/video-card"
import { prisma } from "@/lib/prisma"
import { getCategories } from "@/lib/data"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"

async function getFeaturedCreators() {
  return prisma.creator.findMany({
    where: { isFeatured: true, isVerified: true },
    take: 6,
    include: { tags: true, _count: { select: { videos: true } } },
    orderBy: { subscriberCount: "desc" },
  })
}

async function getRecentVideos() {
  return prisma.video.findMany({
    where: { isPublic: true, creator: { isVerified: true } },
    take: 12,
    orderBy: { publishedAt: "desc" },
    include: {
      creator: { select: { id: true, displayName: true, slug: true, avatar: true } },
      platforms: true,
      tags: true,
    },
  })
}

async function getStats() {
  const [totalCreators, totalVideos, totalPlatforms] = await Promise.all([
    prisma.creator.count({ where: { isVerified: true } }),
    prisma.video.count({ where: { isPublic: true, creator: { isVerified: true } } }),
    prisma.videoPlatform.count({ where: { video: { isPublic: true, creator: { isVerified: true } } } }),
  ])
  return { totalCreators, totalVideos, totalPlatforms }
}

export default async function HomePage() {
  const [featuredCreators, recentVideos, stats, categories] = await Promise.all([
    getFeaturedCreators(),
    getRecentVideos(),
    getStats(),
    getCategories(),
  ])

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background pt-20 pb-16 px-4">
          <div className="container max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Tv2 className="h-10 w-10 text-primary" />
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">ReactorHub</h1>
            </div>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Discover reaction content creators across YouTube, Patreon, Rumble, and more.
            </p>

            <form action="/search" method="GET" className="flex gap-2 max-w-lg mx-auto mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  name="q"
                  placeholder="Search creators, videos, or songs…"
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <Button type="submit" size="lg">Search</Button>
            </form>

            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-border bg-background hover:bg-muted transition-colors"
                >
                  {cat.image && <img src={cat.image} alt="" className="h-4 w-4 rounded object-cover" />}
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y border-border/40 bg-card/50 py-4">
          <div className="container max-w-screen-xl mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-8 text-center">
              {[
                { value: stats.totalCreators, label: "Creators" },
                { value: stats.totalVideos, label: "Videos" },
                { value: stats.totalPlatforms, label: "Platform Links" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-primary">{s.value.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Creators */}
        <section className="container max-w-screen-xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Featured Creators</h2>
            <ButtonLink href="/creator" variant="ghost" size="sm">View All →</ButtonLink>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {featuredCreators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator as Creator & { tags: Tag[]; _count: { videos: number } }} />
            ))}
          </div>
        </section>

        {/* Recent Videos */}
        <section className="container max-w-screen-xl mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recently Added</h2>
            <ButtonLink href="/search?sort=newest" variant="ghost" size="sm">Browse All →</ButtonLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {recentVideos.map((video) => (
              <VideoCard
                key={video.id}
                video={video as Video & { creator: Pick<Creator, "displayName" | "slug" | "avatar">; platforms: VideoPlatform[]; tags: Tag[] }}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
