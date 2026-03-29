import { prisma } from "@/lib/prisma"
import { ok } from "@/lib/api-utils"

export const dynamic = "force-dynamic"

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      genres: { orderBy: { sortOrder: "asc" } },
    },
  })

  return ok(categories)
}
