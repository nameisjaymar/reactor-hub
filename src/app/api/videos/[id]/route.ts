import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/api-utils"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      creator: { include: { tags: true } },
      platforms: true,
      tags: true,
    },
  })
  if (!video || !video.creator.isVerified) return err("Video not found", 404)
  return ok(video)
}
