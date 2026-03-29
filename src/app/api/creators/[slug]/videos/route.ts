import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, parsePage, parseLimit, paginate, paginationMeta } from "@/lib/api-utils"

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sp = req.nextUrl.searchParams
  const category = sp.get("category") || ""
  const sort = sp.get("sort") || "newest"
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const q = sp.get("q") || ""
  const tag = sp.get("tag") || ""

  const creator = await prisma.creator.findUnique({ where: { slug }, select: { id: true, isVerified: true } })
  if (!creator || !creator.isVerified) return err("Creator not found", 404)

  const where: Record<string, unknown> = { creatorId: creator.id, isPublic: true }
  if (q) where.title = { contains: q, mode: "insensitive" }
  if (category) where.category = { equals: category, mode: "insensitive" }
  if (tag) where.tags = { some: { name: tag } }

  const orderBy =
    sort === "oldest"
      ? { publishedAt: "asc" as const }
      : sort === "most-views"
      ? { viewCount: "desc" as const }
      : { publishedAt: "desc" as const }

  const [data, total] = await Promise.all([
    prisma.video.findMany({
      where,
      orderBy,
      ...paginate(page, limit),
      include: { platforms: true, tags: true },
    }),
    prisma.video.count({ where }),
  ])

  return ok({ data, pagination: paginationMeta(total, page, limit) })
}
