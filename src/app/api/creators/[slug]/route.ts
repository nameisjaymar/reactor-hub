import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/api-utils"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const creator = await prisma.creator.findUnique({
    where: { slug },
    include: {
      tags: true,
      _count: { select: { videos: true } },
    },
  })
  if (!creator) return err("Creator not found", 404)
  return ok(creator)
}
