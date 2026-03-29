import { Suspense } from "react"
import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { CreatorCard } from "@/components/creators/creator-card"
import { VideoCard } from "@/components/videos/video-card"
import { EmptyState } from "@/components/shared/empty-state"
import { getCategories } from "@/lib/data"
import type { Creator, Tag, Video, VideoPlatform } from "@/types"
import type { Prisma } from "@prisma/client"

interface Props {
  searchParams: Promise<{
    q?: string; category?: string; genre?: string; platform?: string
    tag?: string; paywall?: string; sort?: string; type?: string; page?: string
  }>
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams
  const q = sp.q || ""
  const category = sp.category || ""
  const genre = sp.genre || ""
  const platform = sp.platform || ""
  const tag = sp.tag || ""
  const paywall = sp.paywall || "all"
  const sort = sp.sort || "newest"
  const type = sp.type || "all"
  const page = Math.max(1, parseInt(sp.page || "1"))
  const limit = 24

  const allCategories = await getCategories()

  // Video filter
  const videoWhere: Prisma.VideoWhereInput = { isPublic: true, creator: { isVerified: true } }
  if (q) videoWhere.OR = [
    { title: { contains: q, mode: "insensitive" } },
    { originalTitle: { contains: q, mode: "insensitive" } },
    { originalArtist: { contains: q, mode: "insensitive" } },
  ]
  if (category) videoWhere.category = { equals: category, mode: "insensitive" }
  if (genre) videoWhere.genre = { equals: genre, mode: "insensitive" }
  if (tag) videoWhere.tags = { some: { name: tag } }
  if (platform) videoWhere.platforms = { some: { platform: platform.toUpperCase() as "YOUTUBE" | "PATREON" | "RUMBLE" | "ODYSEE" | "TWITCH" | "OTHER" } }
  if (paywall === "free") videoWhere.platforms = { some: { isPaywalled: false } }
  if (paywall === "paywalled") videoWhere.platforms = { some: { isPaywalled: true } }

  // Creator filter
  const creatorWhere: Prisma.CreatorWhereInput = { isVerified: true }
  if (q) creatorWhere.displayName = { contains: q, mode: "insensitive" }
  if (tag) creatorWhere.tags = { some: { name: tag } }

  const videoOrderBy: Prisma.VideoOrderByWithRelationInput =
    sort === "oldest" ? { publishedAt: "asc" }
    : sort === "most-views" ? { viewCount: "desc" }
    : { publishedAt: "desc" }

  const showCreators = type === "all" || type === "creators"
  const showVideos = type === "all" || type === "videos"

  const [creators, creatorTotal, videos, videoTotal] = await Promise.all([
    showCreators ? prisma.creator.findMany({
      where: creatorWhere,
      include: { tags: true, _count: { select: { videos: true } } },
      orderBy: { displayName: "asc" },
      take: type === "creators" ? limit : 6,
    }) : Promise.resolve([]),
    showCreators ? prisma.creator.count({ where: creatorWhere }) : Promise.resolve(0),
    showVideos ? prisma.video.findMany({
      where: videoWhere,
      include: {
        creator: { select: { id: true, displayName: true, slug: true, avatar: true, isVerified: true } },
        platforms: true,
        tags: true,
      },
      orderBy: videoOrderBy,
      skip: (page - 1) * limit,
      take: limit,
    }) : Promise.resolve([]),
    showVideos ? prisma.video.count({ where: videoWhere }) : Promise.resolve(0),
  ])

  const matchedCategory = category ? allCategories.find((c) => c.name.toLowerCase() === category.toLowerCase()) : null
  const genreOptions = matchedCategory ? matchedCategory.genres.map((g) => g.name) : []
  const hasResults = creators.length > 0 || videos.length > 0

  // Build URL helper
  function buildUrl(changes: Record<string, string>) {
    const params = new URLSearchParams({ q, category, genre, platform, tag, paywall, sort, type, page: String(page), ...changes })
    // Remove empty
    for (const [k, v] of [...params.entries()]) if (!v || v === "all" || v === "0") params.delete(k)
    return `/search?${params.toString()}`
  }

  return (
    <div className="w-full max-w-screen-xl mx-auto px-4 py-8">
      <div className="flex gap-6">
        {/* Filter sidebar */}
        <aside className="w-56 shrink-0 hidden lg:block space-y-6">
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Filters</h3>
            <form method="GET" id="filter-form" className="space-y-4">
              <input type="hidden" name="q" value={q} />

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Category</label>
                <select name="category" defaultValue={category} className="w-full px-2 py-1.5 text-sm rounded-md border border-border bg-card">
                  <option value="">All Categories</option>
                  {allCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              {genreOptions.length > 0 && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Genre</label>
                  <select name="genre" defaultValue={genre} className="w-full px-2 py-1.5 text-sm rounded-md border border-border bg-card">
                    <option value="">All Genres</option>
                    {genreOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Platform</label>
                <select name="platform" defaultValue={platform} className="w-full px-2 py-1.5 text-sm rounded-md border border-border bg-card">
                  <option value="">All Platforms</option>
                  <option value="youtube">YouTube</option>
                  <option value="patreon">Patreon</option>
                  <option value="rumble">Rumble</option>
                  <option value="odysee">Odysee</option>
                  <option value="twitch">Twitch</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Access</label>
                <select name="paywall" defaultValue={paywall} className="w-full px-2 py-1.5 text-sm rounded-md border border-border bg-card">
                  <option value="all">Free & Paid</option>
                  <option value="free">Free Only</option>
                  <option value="paywalled">Paywalled Only</option>
                </select>
              </div>

              <button type="submit" className="w-full py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                Apply Filters
              </button>
              {(category || genre || platform || paywall !== "all") && (
                <Link href={buildUrl({ category: "", genre: "", platform: "", paywall: "" })} className="block text-center text-xs text-muted-foreground hover:text-foreground">
                  Clear filters
                </Link>
              )}
            </form>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1.5">Sort</label>
            <div className="space-y-1">
              {[{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }, { value: "most-views", label: "Most Views" }].map((s) => (
                <Link key={s.value} href={buildUrl({ sort: s.value })}
                  className={`block px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors ${sort === s.value ? "bg-muted font-medium" : ""}`}>
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Search bar + type tabs */}
          <div className="mb-6">
            <form method="GET" className="flex gap-2 mb-4 max-w-2xl">
              <input name="q" defaultValue={q} placeholder="Search…"
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              <input type="hidden" name="category" value={category} />
              <input type="hidden" name="genre" value={genre} />
              <input type="hidden" name="platform" value={platform} />
              <input type="hidden" name="paywall" value={paywall} />
              <input type="hidden" name="sort" value={sort} />
              <input type="hidden" name="type" value={type} />
              <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90">Search</button>
            </form>

            <div className="flex gap-2">
              {[{ value: "all", label: "All" }, { value: "videos", label: `Videos (${videoTotal})` }, { value: "creators", label: `Creators (${creatorTotal})` }].map((t) => (
                <Link key={t.value} href={buildUrl({ type: t.value, page: "1" })}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors ${type === t.value ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"}`}>
                  {t.label}
                </Link>
              ))}
            </div>
          </div>

          {!hasResults ? (
            <EmptyState
              title={q ? `No results for "${q}"` : "No results found"}
              description="Try different keywords or adjust your filters."
            />
          ) : (
            <Suspense>
              {showCreators && creators.length > 0 && (
                <section className="mb-8">
                  {type === "all" && <h2 className="text-lg font-semibold mb-4">Creators ({creatorTotal})</h2>}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {creators.map((creator) => (
                      <CreatorCard key={creator.id} creator={creator as Creator & { tags: Tag[]; _count: { videos: number } }} />
                    ))}
                  </div>
                </section>
              )}

              {showVideos && videos.length > 0 && (
                <section>
                  {type === "all" && <h2 className="text-lg font-semibold mb-4">Videos ({videoTotal})</h2>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {videos.map((video) => (
                      <VideoCard
                        key={video.id}
                        video={video as Video & { creator: Pick<Creator, "displayName" | "slug" | "avatar">; platforms: VideoPlatform[]; tags: Tag[] }}
                      />
                    ))}
                  </div>

                  {videoTotal > limit && (
                    <div className="flex justify-center gap-2 mt-8">
                      {page > 1 && <Link href={buildUrl({ page: String(page - 1) })} className="px-4 py-2 border border-border rounded-md hover:bg-muted text-sm">← Prev</Link>}
                      <span className="px-4 py-2 text-sm text-muted-foreground">Page {page} of {Math.ceil(videoTotal / limit)}</span>
                      {page < Math.ceil(videoTotal / limit) && <Link href={buildUrl({ page: String(page + 1) })} className="px-4 py-2 border border-border rounded-md hover:bg-muted text-sm">Next →</Link>}
                    </div>
                  )}
                </section>
              )}
            </Suspense>
          )}
        </div>
      </div>
    </div>
  )
}
