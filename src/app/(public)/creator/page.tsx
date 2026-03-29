import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, X } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { getCategories } from "@/lib/data"
import { CreatorCard } from "@/components/creators/creator-card"
import { EmptyState } from "@/components/shared/empty-state"
import type { Creator, Tag } from "@/types"

interface Props {
  searchParams: Promise<{ q?: string; category?: string; tag?: string; sort?: string; page?: string }>
}

export default async function CreatorsPage({ searchParams }: Props) {
  const sp = await searchParams
  const q = sp.q || ""
  const category = sp.category || ""
  const tag = sp.tag || ""
  const sort = sp.sort || "name-asc"
  const page = Math.max(1, parseInt(sp.page || "1"))
  const limit = 24

  const [categories, popularTags] = await Promise.all([
    getCategories(),
    prisma.tag.findMany({
      where: { creators: { some: { isVerified: true } } },
      include: { _count: { select: { creators: true } } },
      orderBy: { creators: { _count: "desc" } },
      take: 20,
    }),
  ])

  const where: Record<string, unknown> = { isVerified: true }
  if (q) where.displayName = { contains: q, mode: "insensitive" }
  if (category) where.videos = { some: { category: { equals: category, mode: "insensitive" } } }
  if (tag) where.tags = { some: { name: tag } }

  const orderBy =
    sort === "subscribers" ? { subscriberCount: "desc" as const }
    : sort === "newest" ? { createdAt: "desc" as const }
    : sort === "name-desc" ? { displayName: "desc" as const }
    : { displayName: "asc" as const }

  const [creators, total] = await Promise.all([
    prisma.creator.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { tags: true, _count: { select: { videos: true } } },
    }),
    prisma.creator.count({ where }),
  ])

  // Build URL helper
  function buildUrl(overrides: Record<string, string>) {
    const params = new URLSearchParams()
    const merged = { q, category, tag, sort, ...overrides }
    Object.entries(merged).forEach(([k, v]) => { if (v && v !== "name-asc") params.set(k, v) })
    const qs = params.toString()
    return `/creator${qs ? `?${qs}` : ""}`
  }

  const hasFilters = q || category || tag

  return (
    <div className="container max-w-screen-xl mx-auto px-4 py-8">
      {/* Header + Search */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Discover Creators</h1>
        <p className="text-muted-foreground mb-6">Find your favorite reaction content creators</p>

        <form method="GET" className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by name…"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          {category && <input type="hidden" name="category" value={category} />}
          {tag && <input type="hidden" name="tag" value={tag} />}
          <select name="sort" defaultValue={sort} className="px-3 py-2.5 text-sm rounded-lg border border-border bg-card">
            <option value="name-asc">Name A-Z</option>
            <option value="name-desc">Name Z-A</option>
            <option value="subscribers">Most Subscribers</option>
            <option value="newest">Newest</option>
          </select>
          <button type="submit" className="px-5 py-2.5 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors">
            Search
          </button>
        </form>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Categories</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildUrl({ category: "", page: "" })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
              !category
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border hover:bg-muted"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.name, page: "" })}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                category === cat.name
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border hover:bg-muted"
              }`}
            >
              {cat.image && (
                <Image src={cat.image} alt="" width={20} height={20} className="rounded-sm object-cover" />
              )}
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Tags */}
      {popularTags.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Popular Tags</h2>
          <div className="flex flex-wrap gap-2">
            {popularTags.map((t) => (
              <Link
                key={t.id}
                href={buildUrl({ tag: tag === t.name ? "" : t.name, page: "" })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  tag === t.name
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border hover:bg-muted"
                }`}
              >
                {t.image ? (
                  <Image src={t.image} alt="" width={16} height={16} className="rounded-sm object-cover" />
                ) : (
                  <span className="w-4 h-4 rounded-sm bg-muted-foreground/15 flex items-center justify-center text-[9px] font-bold text-muted-foreground">
                    {t.name[0]?.toUpperCase()}
                  </span>
                )}
                #{t.name}
                <span className="text-[10px] opacity-60">{t._count.creators}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Active Filters */}
      {hasFilters && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className="text-sm text-muted-foreground">Filters:</span>
          {q && (
            <Link href={buildUrl({ q: "" })} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium hover:bg-secondary/80">
              Search: &ldquo;{q}&rdquo; <X className="h-3 w-3" />
            </Link>
          )}
          {category && (
            <Link href={buildUrl({ category: "" })} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium hover:bg-secondary/80">
              {category} <X className="h-3 w-3" />
            </Link>
          )}
          {tag && (
            <Link href={buildUrl({ tag: "" })} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium hover:bg-secondary/80">
              #{tag} <X className="h-3 w-3" />
            </Link>
          )}
          <Link href="/creator" className="text-xs text-muted-foreground hover:text-foreground underline">
            Clear all
          </Link>
        </div>
      )}

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{total} creator{total !== 1 ? "s" : ""} found</p>
      </div>

      {creators.length === 0 ? (
        <EmptyState title="No creators found" description="Try a different search, category, or tag." />
      ) : (
        <Suspense>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {creators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator as Creator & { tags: Tag[]; _count: { videos: number } }} />
            ))}
          </div>
        </Suspense>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center gap-2 mt-8">
          {page > 1 && (
            <Link href={buildUrl({ page: String(page - 1) })} className="px-4 py-2 border border-border rounded-lg hover:bg-muted text-sm">
              ← Prev
            </Link>
          )}
          <span className="px-4 py-2 text-sm text-muted-foreground">
            Page {page} of {Math.ceil(total / limit)}
          </span>
          {page < Math.ceil(total / limit) && (
            <Link href={buildUrl({ page: String(page + 1) })} className="px-4 py-2 border border-border rounded-lg hover:bg-muted text-sm">
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
