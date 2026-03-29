import { prisma } from "@/lib/prisma"
import { ok } from "@/lib/api-utils"

export async function GET() {
  const [totalCreators, totalVideos, totalTags, totalPlatforms] = await Promise.all([
    prisma.creator.count({ where: { isVerified: true } }),
    prisma.video.count({ where: { isPublic: true, creator: { isVerified: true } } }),
    prisma.tag.count(),
    prisma.videoPlatform.count({ where: { video: { isPublic: true, creator: { isVerified: true } } } }),
  ])
  return ok({ totalCreators, totalVideos, totalTags, totalPlatforms })
}
