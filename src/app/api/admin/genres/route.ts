import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin, generateSlug } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  const { searchParams } = new URL(req.url)
  const categoryId = searchParams.get("categoryId")

  const where = categoryId ? { categoryId } : {}

  const genres = await prisma.genre.findMany({
    where,
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  })

  // Get video counts per genre name
  const videoCounts = await prisma.video.groupBy({
    by: ["genre"],
    _count: { id: true },
    where: { genre: { not: null } },
  })
  const videoCountMap = Object.fromEntries(
    videoCounts.map((vc) => [vc.genre, vc._count.id])
  )

  const result = genres.map((g) => ({
    ...g,
    videoCount: videoCountMap[g.name] || 0,
  }))

  return ok(result)
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  try {
    const body = await req.json()
    const { name, categoryId, sortOrder } = body

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return err("Name is required")
    }
    if (!categoryId) return err("Category is required")

    const slug = body.slug || generateSlug(name)

    const genre = await prisma.genre.create({
      data: {
        name: name.trim(),
        slug,
        categoryId,
        sortOrder: typeof sortOrder === "number" ? sortOrder : 0,
      },
      include: { category: { select: { id: true, name: true } } },
    })

    return ok(genre, 201)
  } catch {
    return err("Genre with this name may already exist in this category", 500)
  }
}
