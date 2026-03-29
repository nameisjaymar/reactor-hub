import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAuth, generateSlug } from "@/lib/api-utils"

export async function GET() {
  const session = await requireAuth()
  if (!session) return err("Unauthorized", 401)

  const creator = await prisma.creator.findUnique({
    where: { userId: session.user.id },
    include: { tags: true },
  })
  return ok(creator)
}

export async function PUT(req: NextRequest) {
  const session = await requireAuth()
  if (!session) return err("Unauthorized", 401)

  const body = await req.json()
  let creator = await prisma.creator.findUnique({ where: { userId: session.user.id } })

  if (!creator) {
    // Create creator profile
    let slug = generateSlug(body.displayName || session.user.name || "creator")
    const existing = await prisma.creator.findUnique({ where: { slug } })
    if (existing) slug = `${slug}-${Date.now()}`

    creator = await prisma.creator.create({
      data: {
        userId: session.user.id,
        displayName: body.displayName || session.user.name || "Creator",
        slug,
      },
    })
  }

  // Handle slug uniqueness
  if (body.slug && body.slug !== creator.slug) {
    const taken = await prisma.creator.findUnique({ where: { slug: body.slug } })
    if (taken) return err("Slug already taken", 409)
  }

  const { tags: tagNames, ...fields } = body
  const updated = await prisma.creator.update({
    where: { id: creator.id },
    data: {
      ...fields,
      ...(tagNames
        ? {
            tags: {
              set: await Promise.all(
                tagNames.map(async (name: string) => {
                  const tag = await prisma.tag.upsert({
                    where: { name },
                    create: { name },
                    update: {},
                  })
                  return { id: tag.id }
                })
              ),
            },
          }
        : {}),
    },
    include: { tags: true },
  })
  return ok(updated)
}
