"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { PlatformBadge } from "@/components/shared/platform-badge"
import type { Video, VideoPlatform, Tag } from "@/types"
import type { PlatformKey } from "@/lib/constants"

type VideoRow = Video & { platforms: VideoPlatform[]; tags: Tag[] }

export default function VideosPage() {
  const [videos, setVideos] = useState<VideoRow[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [deleting, setDeleting] = useState<string | null>(null)

  async function load(search = "") {
    setLoading(true)
    const r = await fetch(`/api/dashboard/videos?q=${encodeURIComponent(search)}&limit=50`)
    const data = await r.json()
    setVideos(data.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm("Delete this video?")) return
    setDeleting(id)
    const r = await fetch(`/api/dashboard/videos/${id}`, { method: "DELETE" })
    if (r.ok) {
      toast.success("Video deleted")
      setVideos((v) => v.filter((x) => x.id !== id))
    } else {
      toast.error("Failed to delete")
    }
    setDeleting(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Videos</h1>
          <p className="text-muted-foreground mt-1">{videos.length} video{videos.length !== 1 ? "s" : ""}</p>
        </div>
        <ButtonLink href="/dashboard/videos/new">+ Add Video</ButtonLink>
      </div>

      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(q)}
          placeholder="Search your videos…"
          className="px-3 py-2 text-sm rounded-md border border-border bg-card focus:outline-none w-64"
        />
        <Button size="sm" variant="outline" onClick={() => load(q)}>Search</Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading…</p>
      ) : videos.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">No videos yet.</p>
          <ButtonLink href="/dashboard/videos/new">Add your first video</ButtonLink>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Category</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Platforms</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Added</th>
                <th className="px-4 py-3 font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {videos.map((v) => (
                <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/video/${v.id}`} className="font-medium hover:text-primary line-clamp-1">
                      {v.title}
                    </Link>
                    {v.originalArtist && (
                      <p className="text-xs text-muted-foreground mt-0.5">{v.originalArtist} — {v.originalTitle}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{v.category}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {v.platforms.map((p) => (
                        <PlatformBadge key={p.id} platform={p.platform as PlatformKey} isPaywalled={p.isPaywalled} />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                    {new Date(v.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/dashboard/videos/${v.id}/edit`}
                        className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button onClick={() => handleDelete(v.id)} disabled={deleting === v.id}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors" title="Delete">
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
