"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { YouTubeUrlInput, type YouTubeVideoInfo } from "@/components/shared/youtube-url-input"
import type { Video, VideoPlatform, Tag } from "@/types"

interface CategoryWithGenres {
  id: string
  name: string
  slug: string
  image: string | null
  sortOrder: number
  genres: { id: string; name: string; slug: string }[]
}

type VideoData = Video & { platforms: VideoPlatform[]; tags: Tag[] }

interface VideoFormProps {
  initialData?: VideoData
}

interface PlatformEntry {
  platform: string
  url: string
  isPaywalled: boolean
  label: string
}

export function VideoForm({ initialData }: VideoFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [allCategories, setAllCategories] = useState<CategoryWithGenres[]>([])

  // Controlled form fields
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [thumbnailUrl, setThumbnailUrl] = useState(initialData?.thumbnailUrl || "")
  const [publishedAt, setPublishedAt] = useState(
    initialData?.publishedAt ? new Date(initialData.publishedAt).toISOString().split("T")[0] : ""
  )
  const [duration, setDuration] = useState(initialData?.duration?.toString() || "")
  const [originalTitle, setOriginalTitle] = useState(initialData?.originalTitle || "")
  const [originalArtist, setOriginalArtist] = useState(initialData?.originalArtist || "")
  const [originalUrl, setOriginalUrl] = useState(initialData?.originalUrl || "")
  const [category, setCategory] = useState(initialData?.category || "")
  const [genre, setGenre] = useState(initialData?.genre || "")
  const [tags, setTags] = useState<string[]>(initialData?.tags.map((t) => t.name) || [])
  const [newTag, setNewTag] = useState("")
  const [platforms, setPlatforms] = useState<PlatformEntry[]>(
    initialData?.platforms.map((p) => ({
      platform: p.platform,
      url: p.url,
      isPaywalled: p.isPaywalled,
      label: p.label || "",
    })) || [{ platform: "YOUTUBE", url: "", isPaywalled: false, label: "" }]
  )

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setAllCategories(data))
      .catch(() => {})
  }, [])

  function handleYouTubeFetched(info: YouTubeVideoInfo) {
    if (info.title) setTitle(info.title)
    if (info.description) setDescription(info.description.slice(0, 500))
    if (info.thumbnailUrl) setThumbnailUrl(info.thumbnailUrl)
    if (info.publishedAt) setPublishedAt(info.publishedAt)
    if (info.duration) setDuration(info.duration.toString())

    // Auto-add YouTube tags
    if (info.tags?.length) {
      setTags((prev) => {
        const normalized = info.tags!.map((t) => t.toLowerCase().replace(/\s+/g, "-"))
        const merged = [...new Set([...prev, ...normalized])]
        return merged
      })
    }

    // Auto-add YouTube platform if not already there
    const ytUrl = `https://www.youtube.com/watch?v=${info.videoId}`
    setPlatforms((prev) => {
      const hasYt = prev.some((p) => p.platform === "YOUTUBE" && p.url)
      if (hasYt) return prev
      // Replace empty first entry or add new
      if (prev.length === 1 && !prev[0].url) {
        return [{ platform: "YOUTUBE", url: ytUrl, isPaywalled: false, label: "" }]
      }
      return [...prev, { platform: "YOUTUBE", url: ytUrl, isPaywalled: false, label: "" }]
    })
  }

  function addPlatform() {
    setPlatforms((p) => [...p, { platform: "YOUTUBE", url: "", isPaywalled: false, label: "" }])
  }

  function removePlatform(i: number) {
    setPlatforms((p) => p.filter((_, idx) => idx !== i))
  }

  function updatePlatform(i: number, field: keyof PlatformEntry, value: string | boolean) {
    setPlatforms((p) => p.map((item, idx) => idx === i ? { ...item, [field]: value } : item))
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

    const url = initialData
      ? `/api/dashboard/videos/${initialData.id}`
      : "/api/dashboard/videos"
    const method = initialData ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    setSaving(false)

    if (res.ok) {
      toast.success(initialData ? "Video updated!" : "Video added!")
      router.push("/dashboard/videos")
      router.refresh()
    } else {
      const err = await res.json()
      toast.error(err.error || "Failed to save")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* YouTube auto-fill */}
      {!initialData && <YouTubeUrlInput onFetched={handleYouTubeFetched} />}

      <Card>
        <CardHeader><CardTitle>Video Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="My Reaction to…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What happens in this reaction…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
            <div className="flex gap-3 items-start">
              <Input id="thumbnailUrl" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://img.youtube.com/vi/…" className="flex-1" />
              {thumbnailUrl && (
                <img src={thumbnailUrl} alt="Thumbnail preview" className="h-16 w-28 rounded border border-border object-cover shrink-0" />
              )}
            </div>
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
            <Input id="originalTitle" value={originalTitle} onChange={(e) => setOriginalTitle(e.target.value)} placeholder="Ghost Love Score" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="originalArtist">Original Artist / Creator</Label>
            <Input id="originalArtist" value={originalArtist} onChange={(e) => setOriginalArtist(e.target.value)} placeholder="Nightwish" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="originalUrl">Original Content URL</Label>
            <Input id="originalUrl" value={originalUrl} onChange={(e) => setOriginalUrl(e.target.value)} placeholder="https://youtube.com/watch?v=…" />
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
          {saving ? "Saving…" : initialData ? "Update Video" : "Add Video"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/dashboard/videos")}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
