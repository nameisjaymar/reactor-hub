import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { ok, err, requireAdmin, parsePage, parseLimit, paginate, paginationMeta, generateSlug } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)

  const sp = req.nextUrl.searchParams
  const q = sp.get("q") || ""
  const page = parsePage(sp)
  const limit = parseLimit(sp)

  const where: Record<string, unknown> = {}
  if (q) where.displayName = { contains: q, mode: "insensitive" }

  const [data, total] = await Promise.all([
    prisma.creator.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...paginate(page, limit),
      include: { tags: true, _count: { select: { videos: true } }, user: { select: { email: true } } },
    }),
    prisma.creator.count({ where }),
  ])
  return ok({ data, pagination: paginationMeta(total, page, limit) })
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Forbidden", 403)

  try {
    const body = await req.json()
    const { displayName, bio, avatar, banner, country, language, subscriberCount,
      youtubeUrl, youtubeHandle, patreonUrl, rumbleUrl, odyseeUrl, twitchUrl,
      twitterUrl, instagramUrl, tiktokUrl, websiteUrl, isVerified, isFeatured, tags,
      email, password } = body

    if (!displayName || typeof displayName !== "string" || displayName.trim().length < 2) {
      return err("Display name is required (min 2 chars)")
    }

    let slug = body.slug || generateSlug(displayName)
    // Ensure uniqueness
    const existing = await prisma.creator.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`
    }

    // Create user account if credentials provided
    let userId: string | null = null
    if (email && password) {
      if (password.length < 6) {
        return err("Password must be at least 6 characters")
      }
      const existingUser = await prisma.user.findUnique({ where: { email } })
      if (existingUser) {
        return err("A user with this email already exists", 409)
      }
      const passwordHash = await bcrypt.hash(password, 12)
      const user = await prisma.user.create({
        data: {
          email,
          name: displayName.trim(),
          passwordHash,
          role: "CREATOR",
        },
      })
      userId = user.id
    }

    const creator = await prisma.creator.create({
      data: {
        displayName: displayName.trim(),
        slug,
        bio: bio || null,
        avatar: avatar || null,
        banner: banner || null,
        country: country || null,
        language: language || null,
        subscriberCount: subscriberCount ? parseInt(subscriberCount) : null,
        youtubeUrl: youtubeUrl || null,
        youtubeHandle: youtubeHandle || null,
        patreonUrl: patreonUrl || null,
        rumbleUrl: rumbleUrl || null,
        odyseeUrl: odyseeUrl || null,
        twitchUrl: twitchUrl || null,
        twitterUrl: twitterUrl || null,
        instagramUrl: instagramUrl || null,
        tiktokUrl: tiktokUrl || null,
        websiteUrl: websiteUrl || null,
        isVerified: isVerified || false,
        isFeatured: isFeatured || false,
        ...(userId ? { userId } : {}),
        ...(tags && tags.length > 0 ? { tags: { connect: tags.map((id: string) => ({ id })) } } : {}),
      },
    })

    return ok({ ...creator, accountCreated: !!userId }, 201)
  } catch (e) {
    console.error(e)
    return err("Failed to create creator", 500)
  }
}
