import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, parsePage, parseLimit, paginate, paginationMeta } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = sp.get("q") || ""
  const category = sp.get("category") || ""
  const genre = sp.get("genre") || ""
  const tag = sp.get("tag") || ""
  const platform = sp.get("platform") || ""
  const paywall = sp.get("paywall") || "all"
  const sort = sp.get("sort") || "newest"
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const where: Record<string, unknown> = { isPublic: true, creator: { isVerified: true } }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { originalTitle: { contains: q, mode: "insensitive" } },
      { originalArtist: { contains: q, mode: "insensitive" } },
    ]
  }
  if (category) where.category = { equals: category, mode: "insensitive" }
  if (genre) where.genre = { equals: genre, mode: "insensitive" }
  if (tag) where.tags = { some: { name: tag } }
  if (platform) where.platforms = { some: { platform: platform.toUpperCase() } }
  if (paywall === "free") where.platforms = { some: { isPaywalled: false } }
  if (paywall === "paywalled") where.platforms = { some: { isPaywalled: true } }

  const orderBy =
    sort === "oldest"
      ? { publishedAt: "asc" as const }
      : sort === "most-views"
      ? { viewCount: "desc" as const }
      : sort === "name-asc"
      ? { title: "asc" as const }
      : { publishedAt: "desc" as const }

  const [data, total] = await Promise.all([
    prisma.video.findMany({
      where,
      orderBy,
      ...paginate(page, limit),
      include: {
        creator: { select: { id: true, displayName: true, slug: true, avatar: true, isVerified: true } },
        platforms: true,
        tags: true,
      },
    }),
    prisma.video.count({ where }),
  ])

  return ok({ data, pagination: paginationMeta(total, page, limit) })
}
