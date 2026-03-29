"use client"

import { useEffect, useState } from "react"
import { Pencil, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ImageUpload } from "@/components/admin/image-upload"

interface TagRow {
  id: string
  name: string
  category: string | null
  image: string | null
  _count: { videos: number; creators: number }
}

export default function AdminTagsPage() {
  const [tags, setTags] = useState<TagRow[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTag, setEditingTag] = useState<TagRow | null>(null)
  const [editForm, setEditForm] = useState({ name: "", category: "", image: "" })

  async function load() {
    setLoading(true)
    const r = await fetch("/api/admin/tags")
    const data = await r.json()
    setTags(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function startEdit(tag: TagRow) {
    setEditingTag(tag)
    setEditForm({
      name: tag.name,
      category: tag.category || "",
      image: tag.image || "",
    })
  }

  async function handleUpdate() {
    if (!editingTag) return
    if (!editForm.name.trim()) { toast.error("Name is required"); return }

    const r = await fetch("/api/admin/tags", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingTag.id,
        name: editForm.name.trim(),
        category: editForm.category || null,
        image: editForm.image || null,
      }),
    })

    if (r.ok) {
      const updated = await r.json()
      setTags((prev) => prev.map((t) => t.id === editingTag.id ? updated : t))
      setEditingTag(null)
      toast.success("Tag updated")
    } else {
      toast.error("Failed to update")
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete tag "#${name}"? This will remove it from all videos and creators.`)) return
    const r = await fetch("/api/admin/tags", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    })
    if (r.ok) {
      toast.success("Tag deleted")
      setTags((prev) => prev.filter((t) => t.id !== id))
    } else {
      toast.error("Failed to delete")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage Tags</h1>
        <span className="text-sm text-muted-foreground">{tags.length} tags</span>
      </div>

      {/* Edit dialog */}
      {editingTag && (
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Edit Tag: #{editingTag.name}</h3>
            <button onClick={() => setEditingTag(null)} className="p-1 rounded hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Name</label>
              <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Tag Type</label>
              <select
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-md border border-border bg-card"
              >
                <option value="">None</option>
                <option value="genre">Genre</option>
                <option value="content-type">Content Type</option>
                <option value="category">Category</option>
                <option value="mood">Mood</option>
              </select>
            </div>
          </div>
          <ImageUpload value={editForm.image} onChange={(url) => setEditForm({ ...editForm, image: url })} label="Tag Image" />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleUpdate}>Save</Button>
            <Button size="sm" variant="outline" onClick={() => setEditingTag(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Tag</th>
                <th className="px-4 py-3 text-left font-medium">Image</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Videos</th>
                <th className="px-4 py-3 text-left font-medium">Creators</th>
                <th className="px-4 py-3 text-left font-medium w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tags.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-sm">#{t.name}</td>
                  <td className="px-4 py-3">
                    {t.image ? (
                      <img src={t.image} alt={t.name} className="h-6 w-6 rounded object-cover" />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground capitalize">{t.category || "—"}</td>
                  <td className="px-4 py-3">{t._count.videos}</td>
                  <td className="px-4 py-3">{t._count.creators}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEdit(t)}
                        className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(t.id, t.name)}
                        className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors"
                        title={t._count.videos > 0 ? `Used by ${t._count.videos} videos` : "Delete"}>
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
