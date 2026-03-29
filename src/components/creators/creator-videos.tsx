"use client"

import { useState, useEffect, useCallback, useTransition } from "react"
import Image from "next/image"
import { Loader2, Search, X } from "lucide-react"
import { VideoCard } from "@/components/videos/video-card"
import { EmptyState } from "@/components/shared/empty-state"
import type { Video, VideoPlatform, Tag } from "@/types"

type VideoRow = Video & { platforms: VideoPlatform[]; tags: Tag[] }

interface TagWithImage {
  id: string
  name: string
  image: string | null
}

interface CreatorVideosProps {
  slug: string
  categories: string[]
  tags: TagWithImage[]
  initialVideos: VideoRow[]
  initialTotal: number
}

export function CreatorVideos({ slug, categories, tags, initialVideos, initialTotal }: CreatorVideosProps) {
  const [videos, setVideos] = useState<VideoRow[]>(initialVideos)
  const [total, setTotal] = useState(initialTotal)
  const [isPending, startTransition] = useTransition()

  // Filters
  const [q, setQ] = useState("")
  const [activeQ, setActiveQ] = useState("")
  const [category, setCategory] = useState("")
  const [tag, setTag] = useState("")
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)
  const limit = 24

  const fetchVideos = useCallback(async (params: { q: string; category: string; tag: string; sort: string; page: number }) => {
    const sp = new URLSearchParams()
    if (params.q) sp.set("q", params.q)
    if (params.category) sp.set("category", params.category)
    if (params.tag) sp.set("tag", params.tag)
    if (params.sort !== "newest") sp.set("sort", params.sort)
    if (params.page > 1) sp.set("page", String(params.page))
    sp.set("limit", String(limit))

    const res = await fetch(`/api/creators/${slug}/videos?${sp.toString()}`)
    if (res.ok) {
      const data = await res.json()
      setVideos(data.data || [])
      setTotal(data.pagination?.total || 0)
    }
  }, [slug])

  // Refetch when filters change (except search which needs explicit submit)
  useEffect(() => {
    // Skip initial render
    const isInitial = !activeQ && !category && !tag && sort === "newest" && page === 1
    if (isInitial && videos === initialVideos) return

    startTransition(() => {
      fetchVideos({ q: activeQ, category, tag, sort, page })
    })
  }, [activeQ, category, tag, sort, page, fetchVideos, startTransition])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setActiveQ(q)
    setPage(1)
  }

  function handleCategoryChange(cat: string) {
    setCategory(cat)
    setPage(1)
  }

  function handleTagToggle(tagName: string) {
    setTag((prev) => prev === tagName ? "" : tagName)
    setPage(1)
  }

  function handleSortChange(s: string) {
    setSort(s)
    setPage(1)
  }

  function clearAll() {
    setQ("")
    setActiveQ("")
    setCategory("")
    setTag("")
    setSort("newest")
    setPage(1)
  }

  function clearFilter(filter: "q" | "category" | "tag") {
    if (filter === "q") { setQ(""); setActiveQ("") }
    if (filter === "category") setCategory("")
    if (filter === "tag") setTag("")
    setPage(1)
  }

  const hasFilters = activeQ || category || tag
  const totalPages = Math.ceil(total / limit)

  return (
    <div className="border-t border-border pt-8 pb-12">
      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold">Videos</h2>
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search videos…"
                className="pl-8 pr-3 py-1.5 text-sm rounded-md border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 w-48"
              />
            </div>
            <button type="submit" className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90 font-medium transition-colors">
              Search
            </button>
          </form>
          <div className="flex gap-1">
            {[
              { value: "newest", label: "Newest" },
              { value: "oldest", label: "Oldest" },
              { value: "most-views", label: "Most Views" },
            ].map((s) => (
              <button
                key={s.value}
                onClick={() => handleSortChange(s.value)}
                className={`px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                  sort === s.value
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category filter */}
      {categories.length > 1 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handleCategoryChange("")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                !category ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-muted"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  category === cat ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tag filter */}
      {tags.length > 0 && (
        <div className="mb-5">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                key={t.id}
                onClick={() => handleTagToggle(t.name)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                  tag === t.name ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-muted"
                }`}
              >
                {t.image ? (
                  <Image src={t.image} alt="" width={14} height={14} className="rounded-sm object-cover" />
                ) : (
                  <span className="w-3.5 h-3.5 rounded-sm bg-muted-foreground/15 flex items-center justify-center text-[8px] font-bold text-muted-foreground">
                    {t.name[0]?.toUpperCase()}
                  </span>
                )}
                #{t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active filters */}
      {hasFilters && (
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <span className="text-xs text-muted-foreground">Filters:</span>
          {activeQ && (
            <button onClick={() => clearFilter("q")} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-xs hover:bg-secondary/80">
              &ldquo;{activeQ}&rdquo; <X className="h-3 w-3" />
            </button>
          )}
          {category && (
            <button onClick={() => clearFilter("category")} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-xs hover:bg-secondary/80">
              {category} <X className="h-3 w-3" />
            </button>
          )}
          {tag && (
            <button onClick={() => clearFilter("tag")} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-xs hover:bg-secondary/80">
              #{tag} <X className="h-3 w-3" />
            </button>
          )}
          <button onClick={clearAll} className="text-xs text-muted-foreground hover:text-foreground underline">
            Clear all
          </button>
        </div>
      )}

      {/* Results count + loading */}
      <div className="flex items-center gap-2 mb-4">
        <p className="text-xs text-muted-foreground">
          {total} video{total !== 1 ? "s" : ""}{hasFilters ? " matching" : ""}
        </p>
        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      </div>

      {/* Video grid */}
      <div className={`transition-opacity duration-200 ${isPending ? "opacity-50" : "opacity-100"}`}>
        {videos.length === 0 ? (
          <EmptyState title="No videos found" description={hasFilters ? "Try different filters." : "This creator hasn't added any videos."} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {page > 1 && (
            <button onClick={() => setPage(page - 1)} className="px-4 py-2 border border-border rounded-lg hover:bg-muted text-sm transition-colors">
              ← Prev
            </button>
          )}
          <span className="px-4 py-2 text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <button onClick={() => setPage(page + 1)} className="px-4 py-2 border border-border rounded-lg hover:bg-muted text-sm transition-colors">
              Next →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
