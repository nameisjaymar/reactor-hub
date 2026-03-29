import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin } from "@/lib/api-utils"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params

  const creator = await prisma.creator.findUnique({
    where: { id },
    include: {
      tags: true,
      user: { select: { id: true, email: true, name: true } },
      _count: { select: { videos: true } },
    },
  })
  if (!creator) return err("Creator not found", 404)
  return ok(creator)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params
  const body = await req.json()

  // Don't pass through nested/invalid fields directly
  const { tags, user, _count, ...fields } = body

  // Convert subscriberCount to int if provided as string
  if (fields.subscriberCount && typeof fields.subscriberCount === "string") {
    fields.subscriberCount = parseInt(fields.subscriberCount) || null
  }

  const creator = await prisma.creator.update({ where: { id }, data: fields })
  return ok(creator)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)
  const { id } = await params
  await prisma.creator.delete({ where: { id } })
  return ok({ success: true })
}
