"use client"

import { useEffect, useState } from "react"
import { BadgeCheck, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import type { Creator } from "@/types"

type CreatorRow = Creator & { _count: { videos: number }; user?: { email: string } | null }

export default function AdminCreatorsPage() {
  const [creators, setCreators] = useState<CreatorRow[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")

  async function load(search = "") {
    setLoading(true)
    const r = await fetch(`/api/admin/creators?q=${encodeURIComponent(search)}&limit=50`)
    const data = await r.json()
    setCreators(data.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function toggleVerify(id: string, current: boolean) {
    const r = await fetch(`/api/admin/creators/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVerified: !current }),
    })
    if (r.ok) {
      setCreators((prev) => prev.map((c) => c.id === id ? { ...c, isVerified: !current } : c))
      toast.success(current ? "Unverified" : "Verified!")
    }
  }

  async function toggleFeatured(id: string, current: boolean) {
    const r = await fetch(`/api/admin/creators/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !current }),
    })
    if (r.ok) {
      setCreators((prev) => prev.map((c) => c.id === id ? { ...c, isFeatured: !current } : c))
      toast.success(current ? "Unfeatured" : "Featured!")
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete creator "${name}" and all their videos?`)) return
    const r = await fetch(`/api/admin/creators/${id}`, { method: "DELETE" })
    if (r.ok) {
      toast.success("Creator deleted")
      setCreators((prev) => prev.filter((c) => c.id !== id))
    } else {
      toast.error("Failed to delete")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage Creators</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{creators.length} creators</span>
          <ButtonLink href="/admin/creators/new" size="sm">
            <Plus className="h-4 w-4 mr-1" /> Add Creator
          </ButtonLink>
        </div>
      </div>

      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load(q)}
          placeholder="Search creators…"
          className="px-3 py-2 text-sm rounded-md border border-border bg-card focus:outline-none w-64" />
        <Button size="sm" variant="outline" onClick={() => load(q)}>Search</Button>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Videos</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium w-56">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {creators.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{c.displayName}</span>
                      {c.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground">/{c.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{c.user?.email || "—"}</td>
                  <td className="px-4 py-3">{c._count.videos}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5 text-xs">
                      <span className={c.isVerified ? "text-primary" : "text-muted-foreground"}>
                        {c.isVerified ? "Verified" : "Unverified"}
                      </span>
                      <span className={c.isFeatured ? "text-yellow-500" : "text-muted-foreground"}>
                        {c.isFeatured ? "Featured" : "Normal"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <ButtonLink href={`/admin/creators/${c.id}/edit`}
                        variant="ghost" size="sm" className="h-7 px-2 text-xs">
                        <Pencil className="h-3 w-3 mr-1" /> Edit
                      </ButtonLink>
                      <button onClick={() => toggleVerify(c.id, c.isVerified)}
                        className="px-2 py-1 text-xs rounded border border-border hover:bg-muted transition-colors">
                        {c.isVerified ? "Unverify" : "Verify"}
                      </button>
                      <button onClick={() => toggleFeatured(c.id, c.isFeatured)}
                        className="px-2 py-1 text-xs rounded border border-border hover:bg-muted transition-colors">
                        {c.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                      <button onClick={() => handleDelete(c.id, c.displayName)}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors">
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
