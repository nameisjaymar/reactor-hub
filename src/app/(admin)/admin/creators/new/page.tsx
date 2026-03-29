"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Copy, Eye, EyeOff, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"

function generatePassword(length = 12) {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%"
  let pw = ""
  for (let i = 0; i < length; i++) {
    pw += chars[Math.floor(Math.random() * chars.length)]
  }
  return pw
}

export default function AdminCreateCreatorPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [created, setCreated] = useState<{ email: string; password: string; displayName: string } | null>(null)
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
    email: "",
    password: "",
  })

  function update(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleGeneratePassword() {
    const pw = generatePassword()
    update("password", pw)
    setShowPassword(true)
  }

  function copyToClipboard(text: string, label: string) {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied!`)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.displayName.trim()) { toast.error("Display name is required"); return }
    if (form.email && !form.password) { toast.error("Password is required when email is provided"); return }
    if (form.password && !form.email) { toast.error("Email is required when password is provided"); return }
    if (form.password && form.password.length < 6) { toast.error("Password must be at least 6 characters"); return }

    setSaving(true)
    try {
      const r = await fetch("/api/admin/creators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (r.ok) {
        const data = await r.json()
        if (form.email && form.password) {
          // Show credentials screen so admin can copy/share them
          setCreated({ email: form.email, password: form.password, displayName: form.displayName })
          toast.success("Creator and account created!")
        } else {
          toast.success("Creator created (no account)")
          router.push("/admin/creators")
        }
      } else {
        const data = await r.json()
        toast.error(data.error || "Failed to create")
      }
    } catch {
      toast.error("Failed to create creator")
    } finally {
      setSaving(false)
    }
  }

  // After successful creation with credentials, show a summary screen
  if (created) {
    return (
      <div className="max-w-lg space-y-6">
        <h1 className="text-2xl font-bold">Creator Account Created</h1>
        <p className="text-muted-foreground">
          Share these credentials with <strong>{created.displayName}</strong> so they can log in and manage their profile.
        </p>

        <div className="border border-border rounded-lg p-5 bg-card space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <KeyRound className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Login Credentials</h3>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Email</label>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-md bg-muted text-sm font-mono">{created.email}</code>
              <Button type="button" variant="outline" size="sm" onClick={() => copyToClipboard(created.email, "Email")}>
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Password</label>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-md bg-muted text-sm font-mono">
                {showPassword ? created.password : "••••••••••••"}
              </code>
              <Button type="button" variant="outline" size="sm" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => copyToClipboard(created.password, "Password")}>
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full mt-2"
            onClick={() => {
              const text = `ReactorHub Login Credentials\nEmail: ${created.email}\nPassword: ${created.password}\nLogin at: ${window.location.origin}/login`
              copyToClipboard(text, "All credentials")
            }}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy All Credentials
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          The creator can change their password after logging in. Make sure to share these credentials securely.
        </p>

        <div className="flex gap-2">
          <Button onClick={() => router.push("/admin/creators")}>Back to Creators</Button>
          <Button variant="outline" onClick={() => { setCreated(null); setForm({ ...form, displayName: "", slug: "", bio: "", avatar: "", banner: "", country: "", language: "", subscriberCount: "", youtubeUrl: "", youtubeHandle: "", patreonUrl: "", rumbleUrl: "", odyseeUrl: "", twitchUrl: "", twitterUrl: "", instagramUrl: "", tiktokUrl: "", websiteUrl: "", isVerified: false, isFeatured: false, email: "", password: "" }) }}>
            Add Another Creator
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Add Creator</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Account Credentials */}
        <div className="border border-primary/20 rounded-lg p-4 bg-primary/5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Account Credentials</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Create a login account so the creator can sign in and manage their profile. Leave empty to create without an account.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Email</label>
              <Input
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="creator@example.com"
                type="email"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Password</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    placeholder="Min 6 characters"
                    type={showPassword ? "text" : "password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={handleGeneratePassword} className="shrink-0">
                  Generate
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Display Name *</label>
              <Input value={form.displayName} onChange={(e) => update("displayName", e.target.value)} placeholder="Creator Name" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Slug</label>
              <Input value={form.slug} onChange={(e) => update("slug", e.target.value)} placeholder="auto-generated" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Bio</label>
            <Textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} placeholder="Short bio…" rows={3} />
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
              <Input value={form.subscriberCount} onChange={(e) => update("subscriberCount", e.target.value)} placeholder="100000" type="number" />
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
          <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create Creator"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/creators")}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}
