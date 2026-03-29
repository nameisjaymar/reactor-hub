import { NextRequest } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { ok, err, requireAdmin } from "@/lib/api-utils"

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const MAX_SIZE = 2 * 1024 * 1024 // 2MB

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return err("Unauthorized", 401)

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    if (!file) return err("No file provided")

    if (!ALLOWED_TYPES.includes(file.type)) {
      return err("Invalid file type. Allowed: JPEG, PNG, WebP, GIF")
    }

    if (file.size > MAX_SIZE) {
      return err("File too large. Maximum 2MB")
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    const ext = file.name.split(".").pop() || "jpg"
    const safeName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]/gi, "-")
      .toLowerCase()
      .slice(0, 40)
    const uniqueName = `${Date.now()}-${safeName}.${ext}`
    const filePath = path.join(uploadsDir, uniqueName)

    const bytes = await file.arrayBuffer()
    await writeFile(filePath, Buffer.from(bytes))

    return ok({ url: `/uploads/${uniqueName}` })
  } catch {
    return err("Upload failed", 500)
  }
}
