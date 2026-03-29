import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") || ""
  const tags = await prisma.tag.findMany({
    where: category ? { category } : {},
    include: { _count: { select: { videos: true, creators: true } } },
    orderBy: { name: "asc" },
  })
  return ok(tags)
}
