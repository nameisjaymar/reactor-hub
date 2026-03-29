import { NextRequest } from "next/server"
import { ok, err, requireAuth } from "@/lib/api-utils"

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY

// Parse ISO 8601 duration (PT1H2M30S) to total seconds
function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0
  const hours = parseInt(match[1] || "0")
  const minutes = parseInt(match[2] || "0")
  const seconds = parseInt(match[3] || "0")
  return hours * 3600 + minutes * 60 + seconds
}

function extractVideoId(url: string): string | null {
  // youtube.com/watch?v=ID
  let match = url.match(/(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/)
  if (match) return match[1]
  // youtu.be/ID
  match = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/)
  if (match) return match[1]
  // youtube.com/embed/ID
  match = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/)
  if (match) return match[1]
  // youtube.com/shorts/ID
  match = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/)
  if (match) return match[1]
  // bare video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return url
  return null
}

export async function POST(req: NextRequest) {
  const session = await requireAuth()
  if (!session) return err("Unauthorized", 401)

  const { url } = await req.json()
  if (!url) return err("YouTube URL is required")

  const videoId = extractVideoId(url.trim())
  if (!videoId) return err("Could not extract video ID from URL")

  if (!YOUTUBE_API_KEY) {
    // Fallback: return just the thumbnail and video ID without API
    return ok({
      videoId,
      title: "",
      description: "",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      publishedAt: "",
      duration: null,
      tags: [],
      _fallback: true,
      _message: "YouTube API key not configured. Only thumbnail extracted. Add YOUTUBE_API_KEY to .env for full metadata.",
    })
  }

  try {
    const apiUrl = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${YOUTUBE_API_KEY}&part=snippet,contentDetails,statistics`
    const res = await fetch(apiUrl)

    if (!res.ok) {
      const error = await res.json()
      console.error("YouTube API error:", error)
      return err("YouTube API request failed", 502)
    }

    const data = await res.json()
    if (!data.items?.length) return err("Video not found on YouTube", 404)

    const item = data.items[0]
    const snippet = item.snippet
    const contentDetails = item.contentDetails

    // Get best thumbnail
    const thumbs = snippet.thumbnails
    const thumbnailUrl =
      thumbs.maxres?.url || thumbs.high?.url || thumbs.medium?.url || thumbs.default?.url || ""

    return ok({
      videoId,
      title: snippet.title || "",
      description: snippet.description || "",
      thumbnailUrl,
      publishedAt: snippet.publishedAt ? snippet.publishedAt.split("T")[0] : "",
      duration: parseDuration(contentDetails.duration || ""),
      channelTitle: snippet.channelTitle || "",
      tags: snippet.tags?.slice(0, 10) || [],
      viewCount: parseInt(item.statistics?.viewCount || "0"),
    })
  } catch (e) {
    console.error("YouTube fetch error:", e)
    return err("Failed to fetch YouTube data", 500)
  }
}
