"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"

export default function AdminEditCreatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    displayName: "",
    slug: "",
    bio: "",
    avatar: "",
    banner: "",
    country: "",
    language: "",
    subscriberCount: "",
    youtubeUrl: "",
    youtubeHandle: "",
    patreonUrl: "",
    rumbleUrl: "",
    odyseeUrl: "",
    twitchUrl: "",
    twitterUrl: "",
    instagramUrl: "",
    tiktokUrl: "",
    websiteUrl: "",
    isVerified: false,
    isFeatured: false,
  })
  const [email, setEmail] = useState("")
  const [videoCount, setVideoCount] = useState(0)

  useEffect(() => {
    async function load() {
      const r = await fetch(`/api/admin/creators/${id}`)
      if (!r.ok) { toast.error("Creator not found"); router.push("/admin/creators"); return }
      const data = await r.json()
      setForm({
        displayName: data.displayName || "",
        slug: data.slug || "",
        bio: data.bio || "",
        avatar: data.avatar || "",
        banner: data.banner || "",
        country: data.country || "",
        language: data.language || "",
        subscriberCount: data.subscriberCount?.toString() || "",
        youtubeUrl: data.youtubeUrl || "",
        youtubeHandle: data.youtubeHandle || "",
        patreonUrl: data.patreonUrl || "",
        rumbleUrl: data.rumbleUrl || "",
        odyseeUrl: data.odyseeUrl || "",
        twitchUrl: data.twitchUrl || "",
        twitterUrl: data.twitterUrl || "",
        instagramUrl: data.instagramUrl || "",
        tiktokUrl: data.tiktokUrl || "",
        websiteUrl: data.websiteUrl || "",
        isVerified: data.isVerified || false,
        isFeatured: data.isFeatured || false,
      })
      setEmail(data.user?.email || "")
      setVideoCount(data._count?.videos || 0)
      setLoading(false)
    }
    load()
  }, [id, router])

  function update(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.displayName.trim()) { toast.error("Display name is required"); return }

    setSaving(true)
    try {
      const r = await fetch(`/api/admin/creators/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (r.ok) {
        toast.success("Creator updated!")
      } else {
        const data = await r.json()
        toast.error(data.error || "Failed to update")
      }
    } catch {
      toast.error("Failed to update creator")
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <ButtonLink href="/admin/creators" variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </ButtonLink>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Edit: {form.displayName}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
            {email && <span>Account: {email}</span>}
            <span>{videoCount} videos</span>
          </div>
        </div>
        <ButtonLink href={`/admin/creators/${id}/videos`} variant="outline" size="sm">
          Manage Videos →
        </ButtonLink>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Display Name *</label>
              <Input value={form.displayName} onChange={(e) => update("displayName", e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Slug</label>
              <Input value={form.slug} onChange={(e) => update("slug", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Bio</label>
            <Textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} rows={3} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Country</label>
              <Input value={form.country} onChange={(e) => update("country", e.target.value)} placeholder="US" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Language</label>
              <Input value={form.language} onChange={(e) => update("language", e.target.value)} placeholder="English" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Subscribers</label>
              <Input value={form.subscriberCount} onChange={(e) => update("subscriberCount", e.target.value)} type="number" />
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isVerified} onChange={(e) => update("isVerified", e.target.checked)} className="rounded" />
              Verified
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} className="rounded" />
              Featured
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">Images</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ImageUpload value={form.avatar} onChange={(url) => update("avatar", url)} label="Avatar" />
            <ImageUpload value={form.banner} onChange={(url) => update("banner", url)} label="Banner" />
          </div>
        </div>

        {/* Platform Links */}
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">Platform Links</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: "youtubeUrl", label: "YouTube URL", ph: "https://youtube.com/@..." },
              { key: "youtubeHandle", label: "YouTube Handle", ph: "@channelname" },
              { key: "patreonUrl", label: "Patreon URL", ph: "https://patreon.com/..." },
              { key: "rumbleUrl", label: "Rumble URL", ph: "https://rumble.com/c/..." },
              { key: "odyseeUrl", label: "Odysee URL", ph: "https://odysee.com/@..." },
              { key: "twitchUrl", label: "Twitch URL", ph: "https://twitch.tv/..." },
              { key: "twitterUrl", label: "Twitter/X URL", ph: "https://twitter.com/..." },
              { key: "instagramUrl", label: "Instagram URL", ph: "https://instagram.com/..." },
              { key: "tiktokUrl", label: "TikTok URL", ph: "https://tiktok.com/@..." },
              { key: "websiteUrl", label: "Website URL", ph: "https://..." },
            ].map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="text-sm font-medium">{field.label}</label>
                <Input
                  value={(form as Record<string, string | boolean>)[field.key] as string}
                  onChange={(e) => update(field.key, e.target.value)}
                  placeholder={field.ph}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/creators")}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}
