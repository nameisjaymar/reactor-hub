"use client"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, GripVertical } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"

interface CategoryRow {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  sortOrder: number
  videoCount: number
  _count: { genres: number }
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  // Form state
  const [form, setForm] = useState({ name: "", slug: "", description: "", image: "" })

  async function load() {
    setLoading(true)
    const r = await fetch("/api/admin/categories")
    const data = await r.json()
    setCategories(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function resetForm() {
    setForm({ name: "", slug: "", description: "", image: "" })
    setEditing(null)
    setShowAdd(false)
  }

  function startEdit(cat: CategoryRow) {
    setEditing(cat.id)
    setShowAdd(false)
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      image: cat.image || "",
    })
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error("Name is required"); return }

    const url = editing ? `/api/admin/categories/${editing}` : "/api/admin/categories"
    const method = editing ? "PUT" : "POST"

    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    if (r.ok) {
      toast.success(editing ? "Category updated" : "Category created")
      resetForm()
      load()
    } else {
      const data = await r.json()
      toast.error(data.error || "Failed")
    }
  }

  async function handleDelete(id: string, name: string, videoCount: number) {
    if (videoCount > 0) {
      toast.error(`Cannot delete "${name}" — ${videoCount} videos use it`)
      return
    }
    if (!confirm(`Delete category "${name}"?`)) return
    const r = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" })
    if (r.ok) {
      toast.success("Category deleted")
      setCategories((prev) => prev.filter((c) => c.id !== id))
    } else {
      const data = await r.json()
      toast.error(data.error || "Failed to delete")
    }
  }

  const isFormOpen = showAdd || editing

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage Categories</h1>
        <Button size="sm" onClick={() => { resetForm(); setShowAdd(true) }} disabled={!!isFormOpen}>
          <Plus className="h-4 w-4 mr-1" /> Add Category
        </Button>
      </div>

      {isFormOpen && (
        <div className="border border-border rounded-lg p-4 bg-card space-y-4">
          <h3 className="font-semibold">{editing ? "Edit Category" : "New Category"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Name *</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Music" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Slug</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated from name" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Description</label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" rows={2} />
          </div>
          <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} label="Category Image" />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>{editing ? "Update" : "Create"}</Button>
            <Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium w-10">#</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Image</th>
                <th className="px-4 py-3 text-left font-medium">Genres</th>
                <th className="px-4 py-3 text-left font-medium">Videos</th>
                <th className="px-4 py-3 text-left font-medium w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 text-muted-foreground">
                    <GripVertical className="h-3.5 w-3.5" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{cat.name}</div>
                    <p className="text-xs text-muted-foreground">/{cat.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} className="h-8 w-8 rounded object-cover" />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{cat._count.genres}</td>
                  <td className="px-4 py-3">{cat.videoCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEdit(cat)}
                        className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(cat.id, cat.name, cat.videoCount)}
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
