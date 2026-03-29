import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, parsePage, parseLimit, paginationMeta } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = sp.get("q")?.trim() || ""
  const type = sp.get("type") || "all" // all | creators | videos
  const category = sp.get("category") || ""
  const genre = sp.get("genre") || ""
  const platform = sp.get("platform") || ""
  const tag = sp.get("tag") || ""
  const paywall = sp.get("paywall") || "all"
  const language = sp.get("language") || ""
  const country = sp.get("country") || ""
  const sort = sp.get("sort") || "relevance"
  const page = parsePage(sp)
  const limit = parseLimit(sp)
  const offset = (page - 1) * limit

  // Build video filters for Prisma
  const videoWhere: Record<string, unknown> = { isPublic: true, creator: { isVerified: true } }
  if (category) videoWhere.category = { equals: category, mode: "insensitive" }
  if (genre) videoWhere.genre = { equals: genre, mode: "insensitive" }
  if (tag) videoWhere.tags = { some: { name: tag } }
  if (platform) videoWhere.platforms = { some: { platform: platform.toUpperCase() } }
  if (paywall === "free") videoWhere.platforms = { some: { isPaywalled: false } }
  if (paywall === "paywalled") videoWhere.platforms = { some: { isPaywalled: true } }

  const creatorWhere: Record<string, unknown> = { isVerified: true }
  if (language) creatorWhere.language = { equals: language, mode: "insensitive" }
  if (country) creatorWhere.country = { equals: country, mode: "insensitive" }
  if (tag) creatorWhere.tags = { some: { name: tag } }

  let creators: unknown[] = []
  let videos: unknown[] = []
  let creatorTotal = 0
  let videoTotal = 0

  if (q) {
    // Full-text search using tsvector
    if (type !== "videos") {
      try {
        const creatorResults = await prisma.$queryRaw<
          Array<{ id: string; rank: number }>
        >`
          SELECT id, ts_rank("searchVector", plainto_tsquery('english', ${q})) AS rank
          FROM "Creator"
          WHERE "searchVector" @@ plainto_tsquery('english', ${q})
            ${language ? prisma.$queryRaw`AND language = ${language}` : prisma.$queryRaw``}
          ORDER BY rank DESC
          LIMIT ${limit + 50}
        `
        const creatorIds = creatorResults.map((r) => r.id)
        const allCreators = await prisma.creator.findMany({
          where: { id: { in: creatorIds }, ...creatorWhere },
          include: { tags: true, _count: { select: { videos: true } } },
        })
        const rankMap = new Map(creatorResults.map((r) => [r.id, r.rank]))
        const sorted = allCreators.sort((a, b) => (rankMap.get(b.id) || 0) - (rankMap.get(a.id) || 0))
        creatorTotal = sorted.length
        creators = sorted.slice(offset, offset + limit)
      } catch {
        // fallback to ilike
        const allCreators = await prisma.creator.findMany({
          where: { displayName: { contains: q, mode: "insensitive" }, ...creatorWhere },
          include: { tags: true, _count: { select: { videos: true } } },
          skip: offset,
          take: limit,
        })
        creatorTotal = allCreators.length
        creators = allCreators
      }
    }

    if (type !== "creators") {
      try {
        const videoResults = await prisma.$queryRaw<
          Array<{ id: string; rank: number }>
        >`
          SELECT id, ts_rank("searchVector", plainto_tsquery('english', ${q})) AS rank
          FROM "Video"
          WHERE "searchVector" @@ plainto_tsquery('english', ${q})
            AND "isPublic" = true
          ORDER BY rank DESC
          LIMIT ${limit + 200}
        `
        const videoIds = videoResults.map((r) => r.id)
        const allVideos = await prisma.video.findMany({
          where: { id: { in: videoIds }, ...videoWhere },
          include: {
            creator: { select: { id: true, displayName: true, slug: true, avatar: true, isVerified: true } },
            platforms: true,
            tags: true,
          },
        })
        const rankMap = new Map(videoResults.map((r) => [r.id, r.rank]))
        let sorted = allVideos.sort((a, b) => (rankMap.get(b.id) || 0) - (rankMap.get(a.id) || 0))
        if (sort === "newest") sorted = sorted.sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
        if (sort === "most-views") sorted = sorted.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
        videoTotal = sorted.length
        videos = sorted.slice(offset, offset + limit)
      } catch {
        // fallback
        const allVideos = await prisma.video.findMany({
          where: {
            ...videoWhere,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { originalTitle: { contains: q, mode: "insensitive" } },
              { originalArtist: { contains: q, mode: "insensitive" } },
            ],
          },
          include: {
            creator: { select: { id: true, displayName: true, slug: true, avatar: true, isVerified: true } },
            platforms: true,
            tags: true,
          },
          skip: offset,
          take: limit,
          orderBy: { publishedAt: "desc" },
        })
        videoTotal = allVideos.length
        videos = allVideos
      }
    }
  } else {
    // No query — return filtered results
    if (type !== "videos") {
      const [data, total] = await Promise.all([
        prisma.creator.findMany({
          where: creatorWhere,
          include: { tags: true, _count: { select: { videos: true } } },
          orderBy: { displayName: "asc" },
          skip: offset,
          take: limit,
        }),
        prisma.creator.count({ where: creatorWhere }),
      ])
      creators = data
      creatorTotal = total
    }
    if (type !== "creators") {
      const [data, total] = await Promise.all([
        prisma.video.findMany({
          where: videoWhere,
          include: {
            creator: { select: { id: true, displayName: true, slug: true, avatar: true, isVerified: true } },
            platforms: true,
            tags: true,
          },
          orderBy: sort === "most-views" ? { viewCount: "desc" } : { publishedAt: "desc" },
          skip: offset,
          take: limit,
        }),
        prisma.video.count({ where: videoWhere }),
      ])
      videos = data
      videoTotal = total
    }
  }

  return ok({
    q,
    creators,
    videos,
    pagination: {
      page,
      limit,
      creatorTotal,
      videoTotal,
      total: creatorTotal + videoTotal,
      totalPages: Math.ceil((creatorTotal + videoTotal) / limit),
    },
  })
}
