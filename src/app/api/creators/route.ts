import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, parsePage, parseLimit, paginate, paginationMeta } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = sp.get("q") || ""
  const tag = sp.get("tag") || ""
  const category = sp.get("category") || ""
  const featured = sp.get("featured") === "true"
  const sort = sp.get("sort") || "name-asc"
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const where: Record<string, unknown> = { isVerified: true }
  if (q) where.displayName = { contains: q, mode: "insensitive" }
  if (category) where.category = { equals: category, mode: "insensitive" }
  if (featured) where.isFeatured = true
  if (tag) {
    where.tags = { some: { name: tag } }
  }

  const orderBy =
    sort === "subscribers"
      ? { subscriberCount: "desc" as const }
      : sort === "newest"
      ? { createdAt: "desc" as const }
      : sort === "name-desc"
      ? { displayName: "desc" as const }
      : { displayName: "asc" as const }

  const [data, total] = await Promise.all([
    prisma.creator.findMany({
      where,
      orderBy,
      ...paginate(page, limit),
      include: {
        tags: true,
        _count: { select: { videos: true } },
      },
    }),
    prisma.creator.count({ where }),
  ])

  return ok({ data, pagination: paginationMeta(total, page, limit) })
}
