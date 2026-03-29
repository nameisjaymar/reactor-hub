import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, parsePage, parseLimit, paginate, paginationMeta } from "@/lib/api-utils"

export async function GET(req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const sp = req.nextUrl.searchParams
  const type = sp.get("type") || "videos"
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const tag = await prisma.tag.findUnique({ where: { name } })
  if (!tag) return err("Tag not found", 404)

  if (type === "creators") {
    const [data, total] = await Promise.all([
      prisma.creator.findMany({
        where: { isVerified: true, tags: { some: { name } } },
        ...paginate(page, limit),
        include: { tags: true, _count: { select: { videos: true } } },
      }),
      prisma.creator.count({ where: { isVerified: true, tags: { some: { name } } } }),
    ])
    return ok({ tag, data, type, pagination: paginationMeta(total, page, limit) })
  }

  const [data, total] = await Promise.all([
    prisma.video.findMany({
      where: { tags: { some: { name } }, isPublic: true, creator: { isVerified: true } },
      ...paginate(page, limit),
      include: {
        creator: { select: { id: true, displayName: true, slug: true, avatar: true } },
        platforms: true,
        tags: true,
      },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.video.count({ where: { tags: { some: { name } }, isPublic: true, creator: { isVerified: true } } }),
  ])

  return ok({ tag, data, type, pagination: paginationMeta(total, page, limit) })
}
