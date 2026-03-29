"use client"

import { useState } from "react"
import { Loader2, Play } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export interface YouTubeVideoInfo {
  videoId: string
  title: string
  description: string
  thumbnailUrl: string
  publishedAt: string
  duration: number | null
  channelTitle?: string
  tags?: string[]
  viewCount?: number
  _fallback?: boolean
  _message?: string
}

interface YouTubeUrlInputProps {
  onFetched: (info: YouTubeVideoInfo) => void
  defaultUrl?: string
}

export function YouTubeUrlInput({ onFetched, defaultUrl = "" }: YouTubeUrlInputProps) {
  const [url, setUrl] = useState(defaultUrl)
  const [fetching, setFetching] = useState(false)

  async function handleFetch() {
    const trimmed = url.trim()
    if (!trimmed) { toast.error("Paste a YouTube URL first"); return }

    setFetching(true)
    try {
      const res = await fetch("/api/youtube/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Failed to fetch video info")
        return
      }

      if (data._fallback) {
        toast.info(data._message || "Limited data — add YOUTUBE_API_KEY for full details")
      } else {
        toast.success("Video details fetched!")
      }

      onFetched(data)
    } catch {
      toast.error("Failed to fetch video info")
    } finally {
      setFetching(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault()
      handleFetch()
    }
  }

  return (
    <div className="border border-primary/20 rounded-lg p-4 bg-primary/5 space-y-3">
      <div className="flex items-center gap-2">
        <Play className="h-5 w-5 text-red-600" />
        <h3 className="font-semibold text-sm">Quick Add from YouTube</h3>
      </div>
      <p className="text-xs text-muted-foreground">
        Paste a YouTube URL to auto-fill title, description, thumbnail, date, and duration.
      </p>
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="https://www.youtube.com/watch?v=..."
          className="flex-1"
          disabled={fetching}
        />
        <Button type="button" onClick={handleFetch} disabled={fetching || !url.trim()} size="sm">
          {fetching ? (
            <>
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              Fetching…
            </>
          ) : (
            "Fetch"
          )}
        </Button>
      </div>
    </div>
  )
}
