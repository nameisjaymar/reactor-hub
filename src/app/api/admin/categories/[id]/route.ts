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

    if (body.name !== undefined) data.name = body.name.trim()
    if (body.slug !== undefined) data.slug = body.slug
    else if (body.name !== undefined) data.slug = generateSlug(body.name)
    if (body.description !== undefined) data.description = body.description || null
    if (body.image !== undefined) data.image = body.image || null
    if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder

    const category = await prisma.category.update({
      where: { id },
      data,
      include: { genres: true },
    })

    return ok(category)
  } catch {
    return err("Failed to update category", 500)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  const { id } = await params

  const category = await prisma.category.findUnique({ where: { id } })
  if (!category) return err("Category not found", 404)

  // Check if any videos reference this category
  const videoCount = await prisma.video.count({ where: { category: category.name } })
  if (videoCount > 0) {
    return err(`Cannot delete: ${videoCount} videos use this category. Reassign them first.`)
  }

  await prisma.category.delete({ where: { id } })
  return ok({ success: true })
}
