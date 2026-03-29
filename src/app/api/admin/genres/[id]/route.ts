import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin, generateSlug } from "@/lib/api-utils"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  const { id } = await params

  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}

    if (body.name !== undefined) {
      data.name = body.name.trim()
      if (!body.slug) data.slug = generateSlug(body.name)
    }
    if (body.slug !== undefined) data.slug = body.slug
    if (body.categoryId !== undefined) data.categoryId = body.categoryId
    if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder

    const genre = await prisma.genre.update({
      where: { id },
      data,
      include: { category: { select: { id: true, name: true } } },
    })

    return ok(genre)
  } catch {
    return err("Failed to update genre", 500)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  const { id } = await params

  const genre = await prisma.genre.findUnique({ where: { id } })
  if (!genre) return err("Genre not found", 404)

  const videoCount = await prisma.video.count({ where: { genre: genre.name } })
  if (videoCount > 0) {
    return err(`Cannot delete: ${videoCount} videos use this genre. Reassign them first.`)
  }

  await prisma.genre.delete({ where: { id } })
  return ok({ success: true })
}
