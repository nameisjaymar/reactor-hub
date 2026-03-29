"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CategoryWithGenres {
  id: string
  name: string
  slug: string
  image: string | null
  sortOrder: number
  genres: { id: string; name: string; slug: string }[]
}

interface PlatformEntry {
  platform: string
  url: string
  isPaywalled: boolean
  label: string
}

export default function AdminEditVideoPage({ params }: { params: Promise<{ id: string; videoId: string }> }) {
  const { id: creatorId, videoId } = use(params)
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [allCategories, setAllCategories] = useState<CategoryWithGenres[]>([])
  const [category, setCategory] = useState("")

  // Video fields
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [thumbnailUrl, setThumbnailUrl] = useState("")
  const [publishedAt, setPublishedAt] = useState("")
  const [duration, setDuration] = useState("")
  const [originalTitle, setOriginalTitle] = useState("")
  const [originalArtist, setOriginalArtist] = useState("")
  const [originalUrl, setOriginalUrl] = useState("")
  const [genre, setGenre] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")
  const [platforms, setPlatforms] = useState<PlatformEntry[]>([])

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/videos/${videoId}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]).then(([video, cats]) => {
      setTitle(video.title || "")
      setDescription(video.description || "")
      setThumbnailUrl(video.thumbnailUrl || "")
      setPublishedAt(video.publishedAt ? new Date(video.publishedAt).toISOString().split("T")[0] : "")
      setDuration(video.duration?.toString() || "")
      setOriginalTitle(video.originalTitle || "")
      setOriginalArtist(video.originalArtist || "")
      setOriginalUrl(video.originalUrl || "")
      setCategory(video.category || "")
      setGenre(video.genre || "")
      setTags(video.tags?.map((t: { name: string }) => t.name) || [])
      setPlatforms(
        video.platforms?.map((p: PlatformEntry & { id: string }) => ({
          platform: p.platform,
          url: p.url,
          isPaywalled: p.isPaywalled,
          label: p.label || "",
        })) || [{ platform: "YOUTUBE", url: "", isPaywalled: false, label: "" }]
      )
      setAllCategories(cats)
      setLoading(false)
    }).catch(() => {
      toast.error("Failed to load video")
      router.push(`/admin/creators/${creatorId}/videos`)
    })
  }, [videoId, creatorId, router])

  function addPlatform() {
    setPlatforms((p) => [...p, { platform: "YOUTUBE", url: "", isPaywalled: false, label: "" }])
  }

  function removePlatform(i: number) {
    setPlatforms((p) => p.filter((_, idx) => idx !== i))
  }

  function updatePlatform(i: number, field: keyof PlatformEntry, value: string | boolean) {
    setPlatforms((p) => p.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) { toast.error("Title is required"); return }

    setSaving(true)
    const body: Record<string, unknown> = {
      title: title.trim(),
      description: description || null,
      thumbnailUrl: thumbnailUrl || null,
      originalTitle: originalTitle || null,
      originalArtist: originalArtist || null,
      originalUrl: originalUrl || null,
      category: category || null,
      genre: genre || null,
      publishedAt: publishedAt || null,
      duration: duration ? parseInt(duration) : null,
      platforms: platforms.filter((p) => p.url),
      tags,
    }

    const res = await fetch(`/api/admin/videos/${videoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    setSaving(false)

    if (res.ok) {
      toast.success("Video updated!")
      router.push(`/admin/creators/${creatorId}/videos`)
    } else {
      const err = await res.json()
      toast.error(err.error || "Failed to update")
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <ButtonLink href={`/admin/creators/${creatorId}/videos`} variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </ButtonLink>
        <h1 className="text-2xl font-bold">Edit Video</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Video Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
              <Input id="thumbnailUrl" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://img.youtube.com/vi/…" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="publishedAt">Published Date</Label>
                <Input id="publishedAt" type="date" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="duration">Duration (seconds)</Label>
                <Input id="duration" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 720" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Original Content</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="originalTitle">Original Title</Label>
              <Input id="originalTitle" value={originalTitle} onChange={(e) => setOriginalTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="originalArtist">Original Artist / Creator</Label>
              <Input id="originalArtist" value={originalArtist} onChange={(e) => setOriginalArtist(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="originalUrl">Original Content URL</Label>
              <Input id="originalUrl" value={originalUrl} onChange={(e) => setOriginalUrl(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select id="category" value={category} onChange={(e) => { setCategory(e.target.value); setGenre("") }}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-card">
                  <option value="">Select…</option>
                  {allCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="genre">Genre</Label>
                <select id="genre" value={genre} onChange={(e) => setGenre(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-card">
                  <option value="">Select…</option>
                  {[...new Set(
                    category
                      ? allCategories.find((c) => c.name === category)?.genres.map((g) => g.name) || []
                      : allCategories.flatMap((c) => c.genres.map((g) => g.name))
                  )].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Tags</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary text-xs rounded-full">
                  #{t}
                  <button type="button" onClick={() => setTags((prev) => prev.filter((x) => x !== t))} className="text-muted-foreground hover:text-foreground">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={newTag} onChange={(e) => setNewTag(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (newTag && !tags.includes(newTag)) { setTags((p) => [...p, newTag]); setNewTag("") } } }}
                placeholder="Add tag…" className="text-sm" />
              <Button type="button" variant="outline" size="sm" onClick={() => { if (newTag && !tags.includes(newTag)) { setTags((p) => [...p, newTag]); setNewTag("") } }}>
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Platforms</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addPlatform}>
                <Plus className="h-4 w-4 mr-1" /> Add Platform
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {platforms.map((p, i) => (
              <div key={i} className="grid grid-cols-2 gap-3 p-3 border border-border rounded-lg">
                <div className="space-y-1">
                  <Label>Platform</Label>
                  <select value={p.platform} onChange={(e) => updatePlatform(i, "platform", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-border bg-card">
                    {["YOUTUBE", "PATREON", "RUMBLE", "ODYSEE", "TWITCH", "OTHER"].map((pl) => <option key={pl}>{pl}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>URL *</Label>
                  <Input value={p.url} onChange={(e) => updatePlatform(i, "url", e.target.value)} placeholder="https://…" required />
                </div>
                <div className="space-y-1">
                  <Label>Label (optional)</Label>
                  <Input value={p.label} onChange={(e) => updatePlatform(i, "label", e.target.value)} placeholder="Full Reaction, Early Access…" />
                </div>
                <div className="flex items-end gap-4">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={p.isPaywalled} onChange={(e) => updatePlatform(i, "isPaywalled", e.target.checked)} />
                    Paywalled
                  </label>
                  {platforms.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => removePlatform(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Update Video"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push(`/admin/creators/${creatorId}/videos`)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
