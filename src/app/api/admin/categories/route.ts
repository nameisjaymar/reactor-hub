import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin, generateSlug } from "@/lib/api-utils"

export async function GET() {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      genres: { orderBy: { sortOrder: "asc" } },
      _count: { select: { genres: true } },
    },
  })

  // Get video counts per category name
  const videoCounts = await prisma.video.groupBy({
    by: ["category"],
    _count: { id: true },
    where: { category: { not: null } },
  })
  const videoCountMap = Object.fromEntries(
    videoCounts.map((vc) => [vc.category, vc._count.id])
  )

  const result = categories.map((cat) => ({
    ...cat,
    videoCount: videoCountMap[cat.name] || 0,
  }))

  return ok(result)
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  try {
    const body = await req.json()
    const { name, description, image, sortOrder } = body

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return err("Name is required")
    }

    const slug = body.slug || generateSlug(name)

    const existing = await prisma.category.findFirst({
      where: { OR: [{ name: name.trim() }, { slug }] },
    })
    if (existing) return err("Category with this name or slug already exists")

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug,
        description: description || null,
        image: image || null,
        sortOrder: typeof sortOrder === "number" ? sortOrder : 0,
      },
      include: { genres: true },
    })

    return ok(category, 201)
  } catch {
    return err("Failed to create category", 500)
  }
}
