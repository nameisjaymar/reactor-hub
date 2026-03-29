import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/api-utils"
import type { Prisma } from "@prisma/client"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const video = await prisma.video.findUnique({
    where: { id },
    select: { originalTitle: true, originalArtist: true, category: true, creatorId: true },
  })
  if (!video) return err("Video not found", 404)

  const orClauses: Prisma.VideoWhereInput[] = []
  if (video.originalTitle) {
    orClauses.push({ originalTitle: { equals: video.originalTitle, mode: "insensitive" } })
  }
  if (video.originalArtist) {
    orClauses.push({ originalArtist: { equals: video.originalArtist, mode: "insensitive" } })
  }
  if (video.category) {
    orClauses.push({ category: video.category, creatorId: { not: video.creatorId } })
  }

  const related = await prisma.video.findMany({
    where: {
      id: { not: id },
      isPublic: true,
      creator: { isVerified: true },
      OR: orClauses.length > 0 ? orClauses : undefined,
    },
    take: 8,
    include: {
      creator: { select: { id: true, displayName: true, slug: true, avatar: true } },
      platforms: true,
      tags: true,
    },
    orderBy: { viewCount: "desc" },
  })

  return ok(related)
}
