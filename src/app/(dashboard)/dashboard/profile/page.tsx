"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ProfileData {
  displayName: string
  slug: string
  bio: string
  avatar: string
  banner: string
  country: string
  language: string
  youtubeUrl: string
  youtubeHandle: string
  patreonUrl: string
  rumbleUrl: string
  odyseeUrl: string
  twitchUrl: string
  twitterUrl: string
  instagramUrl: string
  tiktokUrl: string
  websiteUrl: string
}

export default function ProfilePage() {
  const [data, setData] = useState<Partial<ProfileData>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/dashboard/profile")
      .then((r) => r.json())
      .then((profile) => {
        if (profile) setData(profile)
        setLoading(false)
      })
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    const form = new FormData(e.currentTarget)
    const body: Record<string, string> = {}
    form.forEach((v, k) => { if (typeof v === "string" && v) body[k] = v })

    const res = await fetch("/api/dashboard/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    setSaving(false)
    if (res.ok) {
      toast.success("Profile saved!")
      const updated = await res.json()
      setData(updated)
    } else {
      const err = await res.json()
      toast.error(err.error || "Failed to save")
    }
  }

  if (loading) return <div className="text-muted-foreground">Loading profile…</div>

  const Field = ({ name, label, placeholder, as: As = "input" }: { name: keyof ProfileData; label: string; placeholder?: string; as?: "input" | "textarea" }) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {As === "textarea" ? (
        <Textarea id={name} name={name} defaultValue={data[name] || ""} placeholder={placeholder} rows={3} />
      ) : (
        <Input id={name} name={name} defaultValue={data[name] || ""} placeholder={placeholder} />
      )}
    </div>
  )

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Edit Profile</h1>
        <p className="text-muted-foreground mt-1">Update your public creator profile.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Basic Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Field name="displayName" label="Display Name" placeholder="Your channel name" />
            <Field name="slug" label="URL Slug" placeholder="your-channel-name" />
            <Field name="bio" label="Bio" placeholder="Tell fans about your content…" as="textarea" />
            <div className="grid grid-cols-2 gap-4">
              <Field name="country" label="Country" placeholder="US" />
              <Field name="language" label="Language" placeholder="English" />
            </div>
            <Field name="avatar" label="Avatar URL" placeholder="https://…" />
            <Field name="banner" label="Banner URL" placeholder="https://…" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Platform Links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {([
              ["youtubeUrl", "YouTube URL"],
              ["youtubeHandle", "YouTube Handle"],
              ["patreonUrl", "Patreon URL"],
              ["rumbleUrl", "Rumble URL"],
              ["odyseeUrl", "Odysee URL"],
              ["twitchUrl", "Twitch URL"],
              ["twitterUrl", "Twitter/X URL"],
              ["instagramUrl", "Instagram URL"],
              ["tiktokUrl", "TikTok URL"],
              ["websiteUrl", "Website URL"],
            ] as [keyof ProfileData, string][]).map(([name, label]) => (
              <Field key={name} name={name} label={label} placeholder="https://…" />
            ))}
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Profile"}
        </Button>
      </form>
    </div>
  )
}
