import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAuth, parsePage, parseLimit, paginate, paginationMeta } from "@/lib/api-utils"
import { youtubeThumbnail } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const session = await requireAuth()
  if (!session) return err("Unauthorized", 401)

  const creator = await prisma.creator.findUnique({ where: { userId: session.user.id } })
  if (!creator) return ok({ data: [], pagination: paginationMeta(0, 1, 24) })

  const sp = req.nextUrl.searchParams
  const q = sp.get("q") || ""
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const where: Record<string, unknown> = { creatorId: creator.id }
  if (q) where.title = { contains: q, mode: "insensitive" }

  const [data, total] = await Promise.all([
    prisma.video.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...paginate(page, limit),
      include: { platforms: true, tags: true },
    }),
    prisma.video.count({ where }),
  ])
  return ok({ data, pagination: paginationMeta(total, page, limit) })
}

export async function POST(req: NextRequest) {
  const session = await requireAuth()
  if (!session) return err("Unauthorized", 401)

  const creator = await prisma.creator.findUnique({ where: { userId: session.user.id } })
  if (!creator) return err("Creator profile not found. Please set up your profile first.", 404)

  const body = await req.json()
  const { platforms, tags: tagNames, publishedAt, duration, ...videoFields } = body

  // Auto-extract thumbnail from YouTube URL
  let thumbnailUrl = videoFields.thumbnailUrl
  if (!thumbnailUrl && platforms?.length) {
    const ytPlatform = platforms.find((p: { platform: string; url: string }) => p.platform === "YOUTUBE")
    if (ytPlatform) thumbnailUrl = youtubeThumbnail(ytPlatform.url)
  }

  const video = await prisma.video.create({
    data: {
      ...videoFields,
      thumbnailUrl,
      creatorId: creator.id,
      publishedAt: publishedAt ? new Date(publishedAt) : null,
      duration: duration ? parseInt(duration) : null,
      platforms: {
        create: platforms?.map((p: { platform: string; url: string; isPaywalled?: boolean; label?: string }) => ({
          platform: p.platform,
          url: p.url,
          isPaywalled: p.isPaywalled ?? false,
          label: p.label,
        })) || [],
      },
      tags: tagNames?.length
        ? {
            connect: await Promise.all(
              tagNames.map(async (name: string) => {
                const normalizedName = name.toLowerCase().replace(/\s+/g, "-")
                const tag = await prisma.tag.upsert({
                  where: { name: normalizedName },
                  create: { name: normalizedName },
                  update: {},
                })
                return { id: tag.id }
              })
            ),
          }
        : undefined,
    },
    include: { platforms: true, tags: true },
  })

  return ok(video, 201)
}
