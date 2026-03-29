import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ITEMS_PER_PAGE } from "@/lib/constants"

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status })
}

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function parsePage(searchParams: URLSearchParams) {
  return Math.max(1, parseInt(searchParams.get("page") || "1"))
}

export function parseLimit(searchParams: URLSearchParams) {
  return Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || String(ITEMS_PER_PAGE))))
}

export function paginate(page: number, limit: number) {
  return { skip: (page - 1) * limit, take: limit }
}

export function paginationMeta(total: number, page: number, limit: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }
}

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session) return null
  return session
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") return null
  return session
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60)
}

export function extractYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
  return match ? match[1] : null
}

export function youtubeThumbnail(url: string): string | null {
  const id = extractYouTubeId(url)
  return id ? `https://img.youtube.com/vi/${id}/maxresdefault.jpg` : null
}
