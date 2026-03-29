import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin } from "@/lib/api-utils"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params

  const video = await prisma.video.findUnique({
    where: { id },
    include: { platforms: true, tags: true, creator: { select: { id: true, displayName: true } } },
  })
  if (!video) return err("Not found", 404)
  return ok(video)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params

  const existing = await prisma.video.findUnique({ where: { id } })
  if (!existing) return err("Not found", 404)

  const body = await req.json()
  const { platforms, tags: tagNames, publishedAt, duration, creator, ...videoFields } = body

  // Update platforms: delete all then recreate
  if (platforms) {
    await prisma.videoPlatform.deleteMany({ where: { videoId: id } })
  }

  const video = await prisma.video.update({
    where: { id },
    data: {
      ...videoFields,
      publishedAt: publishedAt ? new Date(publishedAt) : undefined,
      duration: duration ? parseInt(duration) : undefined,
      ...(platforms
        ? {
            platforms: {
              create: platforms.map((p: { platform: string; url: string; isPaywalled?: boolean; label?: string }) => ({
                platform: p.platform,
                url: p.url,
                isPaywalled: p.isPaywalled ?? false,
                label: p.label,
              })),
            },
          }
        : {}),
      ...(tagNames
        ? {
            tags: {
              set: await Promise.all(
                tagNames.map(async (name: string) => {
                  const normalized = name.toLowerCase().replace(/\s+/g, "-")
                  const tag = await prisma.tag.upsert({
                    where: { name: normalized },
                    create: { name: normalized },
                    update: {},
                  })
                  return { id: tag.id }
                })
              ),
            },
          }
        : {}),
    },
    include: { platforms: true, tags: true },
  })
  return ok(video)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params

  const existing = await prisma.video.findUnique({ where: { id } })
  if (!existing) return err("Not found", 404)

  await prisma.video.delete({ where: { id } })
  return ok({ success: true })
}
