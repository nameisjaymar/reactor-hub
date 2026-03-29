import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin } from "@/lib/api-utils"

export async function GET() {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { videos: true, creators: true } } },
    orderBy: { name: "asc" },
  })
  return ok(tags)
}

export async function PUT(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id, name, category, image } = await req.json()
  if (!id) return err("Tag id is required")
  const data: Record<string, unknown> = {}
  if (name !== undefined) data.name = name.trim()
  if (category !== undefined) data.category = category || null
  if (image !== undefined) data.image = image || null
  const tag = await prisma.tag.update({
    where: { id },
    data,
    include: { _count: { select: { videos: true, creators: true } } },
  })
  return ok(tag)
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await req.json()
  await prisma.tag.delete({ where: { id } })
  return ok({ success: true })
}
