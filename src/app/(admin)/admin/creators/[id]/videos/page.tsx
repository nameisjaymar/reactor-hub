"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ExternalLink, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import type { Video, VideoPlatform, Tag } from "@/types"

type VideoRow = Video & { platforms: VideoPlatform[]; tags: Tag[] }

export default function AdminCreatorVideosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [videos, setVideos] = useState<VideoRow[]>([])
  const [creatorName, setCreatorName] = useState("")
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")

  async function loadCreator() {
    const r = await fetch(`/api/admin/creators/${id}`)
    if (r.ok) {
      const data = await r.json()
      setCreatorName(data.displayName)
    }
  }

  async function loadVideos(search = "") {
    setLoading(true)
    const r = await fetch(`/api/admin/creators/${id}/videos?q=${encodeURIComponent(search)}&limit=100`)
    if (r.ok) {
      const data = await r.json()
      setVideos(data.data || [])
    }
    setLoading(false)
  }

  useEffect(() => { loadCreator(); loadVideos() }, [id])

  async function handleDelete(videoId: string, title: string) {
    if (!confirm(`Delete video "${title}"?`)) return
    const r = await fetch(`/api/admin/videos/${videoId}`, { method: "DELETE" })
    if (r.ok) {
      toast.success("Video deleted")
      setVideos((prev) => prev.filter((v) => v.id !== videoId))
    } else {
      toast.error("Failed to delete")
    }
  }

  function formatDuration(seconds: number | null) {
    if (!seconds) return "—"
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <ButtonLink href={`/admin/creators/${id}/edit`} variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Edit
        </ButtonLink>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Videos: {creatorName}</h1>
          <p className="text-sm text-muted-foreground">{videos.length} videos</p>
        </div>
        <ButtonLink href={`/admin/creators/${id}/videos/new`} size="sm">
          <Plus className="h-4 w-4 mr-1" /> Add Video
        </ButtonLink>
      </div>

      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadVideos(q)}
          placeholder="Search videos…"
          className="px-3 py-2 text-sm rounded-md border border-border bg-card focus:outline-none w-64"
        />
        <Button size="sm" variant="outline" onClick={() => loadVideos(q)}>Search</Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg font-medium mb-2">No videos yet</p>
          <p className="text-sm mb-4">Add this creator&apos;s first video</p>
          <ButtonLink href={`/admin/creators/${id}/videos/new`} size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add Video
          </ButtonLink>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Video</th>
                <th className="px-4 py-3 text-left font-medium">Original Content</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Platforms</th>
                <th className="px-4 py-3 text-left font-medium">Duration</th>
                <th className="px-4 py-3 text-left font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {videos.map((v) => (
                <tr key={v.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {v.thumbnailUrl && (
                        <img src={v.thumbnailUrl} alt="" className="h-10 w-16 rounded object-cover shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate">{v.title}</p>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {v.tags.slice(0, 3).map((t) => (
                            <span key={t.id} className="text-[10px] px-1.5 py-0.5 bg-secondary rounded">#{t.name}</span>
                          ))}
                          {v.tags.length > 3 && <span className="text-[10px] text-muted-foreground">+{v.tags.length - 3}</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <p className="text-xs truncate max-w-[150px]">{v.originalTitle || "—"}</p>
                    <p className="text-xs truncate max-w-[150px]">{v.originalArtist || ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs">{v.category || "—"}</span>
                    {v.genre && <p className="text-[10px] text-muted-foreground">{v.genre}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {v.platforms.map((p) => (
                        <a
                          key={p.id}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
                        >
                          {p.platform}
                          {p.isPaywalled && " 💰"}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDuration(v.duration)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <ButtonLink
                        href={`/admin/creators/${id}/videos/${v.id}/edit`}
                        variant="ghost"
                        size="sm"
                        className="text-xs h-7 px-2"
                      >
                        Edit
                      </ButtonLink>
                      <button
                        onClick={() => handleDelete(v.id, v.title)}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
